import type { Plugin } from 'vite';

/**
 * Makes the app's style sheet stop blocking the first paint. The boot splash
 * in index.html carries its own inline styles, so the page can paint it as
 * soon as the HTML arrives; the sheet then loads beside the script and the
 * splash stays up until it has applied (see hideSplash in src/shared/pwa/app.ts).
 * A <noscript> copy keeps the page styled where scripts are off.
 */
export function deferStyles(html: string): string {
  return html.replace(/<link rel="stylesheet"( crossorigin)? href="([^"]*\/assets\/[^"]+\.css)">/g,
    (_, cors: string | undefined, href: string) =>
      `<link rel="stylesheet"${cors ?? ''} href="${href}" media="print" onload="this.media='all'">`
      + `<noscript><link rel="stylesheet" href="${href}"></noscript>`);
}

export function deferEntryStyles(): Plugin {
  return {
    name: 'donke-defer-styles',
    apply: 'build',
    transformIndexHtml: { order: 'post', handler: deferStyles },
  };
}
