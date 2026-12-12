import { expect, test } from 'bun:test';
import { precachePlan, PHONE_ART } from '../build/precache';

const files = [
  'index.html', 'service-worker.js', 'manifest.webmanifest',
  'assets/index-AAA.js', 'assets/index-BBB.css',
  'assets/Table-CCC.js', 'assets/Table-DDD.css', 'assets/react-three-fiber.esm-EEE.js', 'assets/GLTFLoader-FFF.js',
  'assets/spade-chronicle-GGG.webp',
  'fonts/new-rocker-latin-v17.woff2', 'fonts/stack-sans-notch-latin-v5.woff2',
  ...PHONE_ART,
];
const html = (base: string) => `<!doctype html><link rel="preload" href="${base}fonts/new-rocker-latin-v17.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fonts/stack-sans-notch-latin-v5.woff2" as="font" type="font/woff2" crossorigin>

<script type="module" crossorigin src="${base}assets/index-AAA.js"></script>
<link rel="stylesheet" crossorigin href="${base}assets/index-BBB.css">`;

test.each(['/', '/donke/'])('splits the build into a start-up shell and idle extras at %s', base => {
  const plan = precachePlan(html(base), files, base);
  expect(plan.shell).toEqual(['', 'assets/index-AAA.js', 'assets/index-BBB.css', 'manifest.webmanifest']);
  // Lazy screens and phone art are extras; the 3D engine, desktop-only art and images in /assets are not.
  expect(plan.extras).toContain('assets/Table-CCC.js');
  expect(plan.extras).toContain('assets/Table-DDD.css');
  expect(plan.extras).toContain('fonts/new-rocker-latin-v17.woff2');
  expect(plan.extras).toContain('art/clover-icons.webp');
  expect(plan.extras).not.toContain('assets/react-three-fiber.esm-EEE.js');
  expect(plan.extras).not.toContain('assets/GLTFLoader-FFF.js');
  expect(plan.extras).not.toContain('assets/spade-chronicle-GGG.webp');
  expect(plan.extras).not.toContain('art/clover-home.webp');
  // Nothing appears in both lists, and every entry exists in the build.
  expect(plan.extras.filter(path => plan.shell.includes(path))).toEqual([]);
  for (const path of [...plan.shell, ...plan.extras]) if (path) expect(files).toContain(path);
});

test('skips listed art the build does not contain', () => {
  const plan = precachePlan(html('/'), files.filter(path => path !== 'art/clover-icons.webp'), '/');
  expect(plan.extras).not.toContain('art/clover-icons.webp');
});

test('the entry style sheet stops blocking the first paint, with a no-script copy', async () => {
  const { deferStyles } = await import('../build/styles');
  const out = deferStyles(html('/donke/'));
  expect(out).toContain('<link rel="stylesheet" crossorigin href="/donke/assets/index-BBB.css" media="print" onload="this.media=\'all\'">');
  expect(out).toContain('<noscript><link rel="stylesheet" href="/donke/assets/index-BBB.css"></noscript>');
  // The worker still finds the entry sheet in the changed page.
  expect(precachePlan(out, files, '/donke/').shell).toContain('assets/index-BBB.css');
});
