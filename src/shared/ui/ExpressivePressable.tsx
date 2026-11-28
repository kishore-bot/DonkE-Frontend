import type { CSSProperties, ReactNode } from 'react';
import { mergeStyles, type Style } from './styles';

export function ExpressivePressable({
  children, onPress, style, containerStyle, label, pressed, disabled = false, scaleTo = 0.96,
  className, feedback,
}: {
  children?: ReactNode;
  onPress?: () => void;
  style?: Style;
  containerStyle?: Style;
  label?: string;
  pressed?: boolean;
  disabled?: boolean;
  scaleTo?: number;
  className?: string;
  feedback?: 'tap' | 'confirm';
}) {
  return (
    <button type="button" className={className ? 'ui-pressable ' + className : 'ui-pressable'} aria-label={label} aria-pressed={pressed}
      style={{ ...mergeStyles(containerStyle), '--press-scale': scaleTo } as CSSProperties}
      onClick={onPress && (() => {
        if (feedback && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
          navigator.vibrate?.(feedback === 'confirm' ? [12, 35, 16] : 9);
        }
        onPress();
      })} disabled={disabled}>
      <span className="ui-pressable-content" style={mergeStyles(style)}>{children}</span>
    </button>
  );
}
