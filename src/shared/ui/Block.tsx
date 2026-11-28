import type { ElementType, ReactNode } from 'react';
import { mergeStyles, type Style } from './styles';

export function Block({ as: Tag = 'div', style, children }: { as?: ElementType; style?: Style; children?: ReactNode }) {
  return <Tag className="approved-block" style={mergeStyles(style)}>{children}</Tag>;
}
