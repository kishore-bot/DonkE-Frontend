import type { CSSProperties, ReactNode } from 'react';
import type { TouchCue } from '../audio/touchSound';
import { mergeStyles, type Style } from './styles';

export function ExpressivePressable({
  children, onPress, style, containerStyle, label, pressed, current, disabled = false, scaleTo = 0.96,
  className, feedback, sound,
}: {
  children?: ReactNode;
  onPress?: () => void;
  style?: Style;
  containerStyle?: Style;
  label?: string;
  pressed?: boolean;
  current?: 'page';
  disabled?: boolean;
  scaleTo?: number;
  className?: string;
  feedback?: 'tap' | 'confirm';
  sound?: TouchCue | 'off';
}) {
  return (
    <button type="button" className={className ? 'ui-pressable ' + className : 'ui-pressable'} aria-label={label} aria-pressed={pressed} aria-current={current} data-touch-sound={sound ?? feedback}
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
