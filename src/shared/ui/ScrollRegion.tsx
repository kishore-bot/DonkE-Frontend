import type { ReactNode } from 'react';
import { mergeStyles, type Style } from './styles';

export function ScrollRegion({ horizontal = false, contentStyle, children }: {
  horizontal?: boolean; contentStyle?: Style; children?: ReactNode;
}) {
  return <div className={horizontal ? 'ui-scroll ui-scroll-horizontal' : 'ui-scroll'} tabIndex={horizontal ? undefined : 0}>
    <div className="ui-block ui-scroll-content" style={mergeStyles(contentStyle)}>{children}</div>
  </div>;
}
