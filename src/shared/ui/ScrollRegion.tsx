import type { ReactNode } from 'react';
import { mergeStyles, type Style } from './styles';

export function ScrollRegion({ horizontal = false, contentStyle, children }: {
  horizontal?: boolean; contentStyle?: Style; children?: ReactNode;
}) {
  return <div className={horizontal ? 'approved-scroll approved-scroll-horizontal' : 'approved-scroll'}>
    <div className="approved-block approved-scroll-content" style={mergeStyles(contentStyle)}>{children}</div>
  </div>;
}
