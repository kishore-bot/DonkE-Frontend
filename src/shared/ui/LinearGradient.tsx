import type { CSSProperties, ElementType, ReactNode } from 'react';
import { Block } from './Block';
import type { Style } from './styles';

export function LinearGradient({ colors, style, children, pointerEvents, as }: {
  colors: string[]; style?: Style; children?: ReactNode; pointerEvents?: CSSProperties['pointerEvents']; as?: ElementType;
}) {
  return <Block as={as} style={[style, { backgroundImage: 'linear-gradient(135deg, ' + colors.join(', ') + ')', pointerEvents }]}>{children}</Block>;
}
