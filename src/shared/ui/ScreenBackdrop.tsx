import type { BgName } from '../helpers/fxMode';
import { FxClip } from './FxClip';
import './screen-backdrop.css';

/**
 * A full-bleed background loop behind a screen's content, with a dark scrim
 * so text stays readable. The parent must be positioned (see
 * `.screen-bg-parent`). Only mounted by the screen that shows it.
 */
export function ScreenBackdrop({ name, className = '' }: { name: BgName; className?: string }) {
  return <div className={`screen-bg ${className}`.trim()} aria-hidden="true">
    <FxClip name={name} mode="loop" />
    <span className="screen-bg-scrim" />
  </div>;
}
