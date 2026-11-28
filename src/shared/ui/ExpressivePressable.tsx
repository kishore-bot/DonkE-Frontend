import type { CSSProperties, ReactNode } from 'react';
import { mergeStyles, type Style } from './styles';

export function ExpressivePressable({
  children, onPress, style, containerStyle, label, pressed, disabled = false, scaleTo = 0.96,
}: {
  children?: ReactNode;
  onPress?: () => void;
  style?: Style;
  containerStyle?: Style;
  label?: string;
  pressed?: boolean;
  disabled?: boolean;
  scaleTo?: number;
}) {
  return (
    <button type="button" className="approved-pressable" aria-label={label} aria-pressed={pressed}
      style={{ ...mergeStyles(containerStyle), '--press-scale': scaleTo } as CSSProperties}
      onClick={onPress} disabled={disabled}>
      <span className="approved-pressable-content" style={mergeStyles(style)}>{children}</span>
    </button>
  );
}
