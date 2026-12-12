import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, posix, resolve } from 'node:path';
import type { Plugin } from 'vite';

/** The art every phone shows on the first screens. Wider screens fetch their own sizes on demand. */
export const PHONE_ART = [
  'art/clover-icons.webp', 'art/clover-home-720.webp', 'art/clover-avatar.webp',
  'art/clover-tile-bots.webp', 'art/clover-tile-replay.webp', 'art/clover-tile-rules.webp',
  'art/clover-tile-power.webp', 'art/clover-tile-online.webp', 'art/clover-challenge-720.webp',
  'art/clover-arena-720.webp', 'icons/icon.svg',
];
/** The 3D engine is large and optional; it is stored the first time it is used. */
const HEAVY = /(react-three-fiber|GLTFLoader|three)[^/]*\.js$/;

export type PrecachePlan = { shell: string[]; extras: string[] };

const unbase = (url: string, base: string) => url.startsWith(base) ? url.slice(base.length) : url.replace(/^\//, '');

/**
 * Splits the built files into what the worker stores at install (the shell:
 * the page and what it needs to start) and what it stores later when idle
 * (extras). Paths are relative to the site base. Pure, so tests can feed it a
 * file list.
 */
export function precachePlan(html: string, files: readonly string[], base: string): PrecachePlan {
  const refs = [...html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)="([^"]+)"[^>]*>/g)].map(match => ({ tag: match[0], url: unbase(match[1]!, base) }));
  const entry = refs.filter(({ tag, url }) => url.startsWith('assets/')
    && (/<script\b/.test(tag) || /rel="(stylesheet|modulepreload)"/.test(tag))).map(ref => ref.url);
  const preloadedFonts = refs.filter(({ tag }) => /as="font"/.test(tag)).map(ref => ref.url);
  const shell = ['', ...new Set([...entry, 'manifest.webmanifest'])];
  const lazy = files.filter(file => /^assets\/.+\.(js|css)$/.test(file) && !HEAVY.test(file));
  const extras = [...new Set([...preloadedFonts, ...PHONE_ART, ...lazy])]
    .filter(path => files.includes(path) && !shell.includes(path));
  return { shell, extras };
}

function listFiles(dir: string, prefix = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory() ? listFiles(join(dir, entry.name), posix.join(prefix, entry.name)) : [posix.join(prefix, entry.name)]);
}

/** Writes the build's file list and version into the emitted service worker. */
export function precache(): Plugin {
  let outDir = '';
  let base = '/';
  return {
    name: 'donke-precache',
    apply: 'build',
    configResolved(config) { outDir = resolve(config.root, config.build.outDir); base = config.base; },
    closeBundle() {
      const worker = join(outDir, 'service-worker.js');
      if (!existsSync(worker) || !existsSync(join(outDir, 'index.html'))) return;
      const html = readFileSync(join(outDir, 'index.html'), 'utf8');
      const plan = precachePlan(html, listFiles(outDir), base);
      const hash = createHash('sha256').update(html);
      for (const path of [...plan.shell, ...plan.extras]) if (path) hash.update(path).update(readFileSync(join(outDir, path)));
      const manifest = JSON.stringify({ version: hash.digest('hex').slice(0, 10), ...plan });
      const source = readFileSync(worker, 'utf8');
      const next = source.replace(/const BUILD = \{[^\n]*\}; \/\/ build-manifest/, () => 'const BUILD = ' + manifest + '; // build-manifest');
      if (next === source) throw new Error('service-worker.js has no build-manifest line to fill in');
      writeFileSync(worker, next);
    },
  };
}
