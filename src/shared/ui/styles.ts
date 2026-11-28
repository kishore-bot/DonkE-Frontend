import type { CSSProperties } from 'react';

/** A style object, or a nested list of them where falsy entries are skipped. */
export type Style = CSSProperties | false | null | undefined | Style[];

export function mergeStyles(style: Style): CSSProperties | undefined {
  if (!Array.isArray(style)) return style || undefined;
  return Object.assign({}, ...((style as unknown[]).flat(Infinity) as CSSProperties[]).filter(Boolean));
}
