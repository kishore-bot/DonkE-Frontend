import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import type { TouchCue } from '../audio/touchSound';
import { haptic } from '../feedback/haptics';
import { mergeStyles, type Style } from './styles';

// The pressed look is set from the DOM on pointerdown, not from React state:
// it shows on the next frame even in a scroller, where the browser holds
// back :active for about 100 ms in case the touch becomes a scroll.
const press = (event: PointerEvent<HTMLButtonElement>) => { event.currentTarget.dataset.pressing = ''; };
const release = (event: PointerEvent<HTMLButtonElement>) => { delete event.currentTarget.dataset.pressing; };

export function ExpressivePressable({
  children, onPress, style, containerStyle, label, pressed, current, disabled = false, pending = false, scaleTo = 0.96,
  className, feedback, sound, onIntent,
}: {
  children?: ReactNode;
  onPress?: () => void;
  style?: Style;
  containerStyle?: Style;
  label?: string;
  pressed?: boolean;
  current?: 'page';
  disabled?: boolean;
  /** Work started by this press is still running: the button dims and ignores more presses. */
  pending?: boolean;
  scaleTo?: number;
  className?: string;
  feedback?: 'tap' | 'confirm';
  sound?: TouchCue | 'off';
  /** Called when a pointer arrives, a touch lands or focus moves here, to warm up what the press will open. */
  onIntent?: () => void;
}) {
  return (
    <button type="button" className={className ? 'ui-pressable ' + className : 'ui-pressable'} aria-label={label} aria-pressed={pressed} aria-current={current} data-touch-sound={sound ?? feedback}
      aria-busy={pending || undefined} data-pending={pending || undefined}
      style={{ ...mergeStyles(containerStyle), '--press-scale': scaleTo } as CSSProperties}
      onPointerDown={event => { press(event); onIntent?.(); }} onPointerUp={release} onPointerCancel={release} onPointerLeave={release}
      onPointerEnter={onIntent && (event => { if (event.pointerType === 'mouse') onIntent(); })} onFocus={onIntent}
      onClick={onPress && (() => {
        if (pending) return;
        // Its own setting, separate from reduced motion: vibration is not motion.
        if (feedback) haptic(feedback);
        onPress();
      })} disabled={disabled}>
      <span className="ui-pressable-content" style={mergeStyles(style)}>{children}</span>
    </button>
  );
}
