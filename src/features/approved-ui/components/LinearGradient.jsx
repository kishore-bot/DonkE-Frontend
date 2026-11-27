import { Block } from './WebLayout';

export function LinearGradient({ colors, style, children, pointerEvents, as }) {
  return <Block as={as} style={[style, { backgroundImage: 'linear-gradient(135deg, ' + colors.join(', ') + ')', pointerEvents }]}>{children}</Block>;
}
