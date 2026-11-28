import type { ReactNode } from 'react';
import { mergeStyles, type Style } from './styles';

export function Text({ style, children }: { style?: Style; children?: ReactNode }) {
  return <span className="approved-text" style={mergeStyles(style)}>{children}</span>;
}
