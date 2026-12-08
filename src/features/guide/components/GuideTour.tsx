import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import type { GuideStep } from '../steps';
import '../styles/guide.css';

type Spot = { top: number; left: number; width: number; height: number; frameHeight: number };

const PAD = 6;
/** Room for the pulsing ring at the frame edge. */
const EDGE = 9;
/** Space between the window and the note, where the "Tap here" chip sits. */
const GAP = 44;
const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/** Steps whose control is on screen now, in order; closing cards always stay. */
function presentSteps(steps: readonly GuideStep[], frame: Element) {
  return steps.filter(step => !step.target || frame.querySelector(step.target));
}

/**
 * Spotlights one control at a time with a short note, inside the app frame.
 * The frame (`.app-shell`) contains layout, so positions are relative to it.
 */
export function GuideTour({ steps, onClose, onPlay }: {
  steps: readonly GuideStep[];
  /** Finished or skipped. */
  onClose: () => void;
  /** The closing card's call to action. */
  onPlay: () => void;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<readonly GuideStep[]>([]);
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<Spot>();
  const step = visible[index];
  const last = index === visible.length - 1;

  // Wait one frame so the home screen has laid out before choosing steps.
  useEffect(() => {
    const frame = layer.current?.closest('.app-shell');
    const id = requestAnimationFrame(() => frame && setVisible(presentSteps(steps, frame)));
    return () => cancelAnimationFrame(id);
  }, [steps]);

  const measure = useCallback(() => {
    const frame = layer.current?.closest('.app-shell');
    const target = step?.target ? frame?.querySelector(step.target) : undefined;
    if (!frame || !target) { setSpot(undefined); return; }
    const box = target.getBoundingClientRect();
    const outer = frame.getBoundingClientRect();
    // Keep the window and its ring inside the frame, which clips overflow.
    const top = Math.max(EDGE, box.top - outer.top - PAD);
    const left = Math.max(EDGE, box.left - outer.left - PAD);
    const bottom = Math.min(outer.height - EDGE, box.bottom - outer.top + PAD);
    const right = Math.min(outer.width - EDGE, box.right - outer.left + PAD);
    const next = { top, left, width: right - left, height: bottom - top, frameHeight: outer.height };
    // Scrolling fires often; re-render only when the window actually moved.
    setSpot(previous => previous && (Object.keys(next) as (keyof Spot)[]).every(key => Math.abs(previous[key] - next[key]) < 0.5) ? previous : next);
  }, [step]);

  // Bring the control into view, then follow it through scrolling and resizing.
  useLayoutEffect(() => {
    const target = step?.target ? layer.current?.closest('.app-shell')?.querySelector(step.target) : undefined;
    target?.scrollIntoView?.({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
    measure();
    let pending = 0;
    const follow = () => { cancelAnimationFrame(pending); pending = requestAnimationFrame(measure); };
    window.addEventListener('resize', follow);
    document.addEventListener('scroll', follow, true);
    const settle = window.setTimeout(measure, 450); // after a smooth scroll
    return () => {
      cancelAnimationFrame(pending);
      window.clearTimeout(settle);
      window.removeEventListener('resize', follow);
      document.removeEventListener('scroll', follow, true);
    };
  }, [step, measure]);

  // Focus the main action (Next or Play), the footer's last button.
  useEffect(() => { primary.current?.querySelector<HTMLButtonElement>('button:last-of-type')?.focus({ preventScroll: true }); }, [step]);

  const next = () => (last ? onClose() : setIndex(value => value + 1));
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

  // A note sits below a control in the upper half of the frame, else above it.
  const below = spot ? spot.top + spot.height / 2 < spot.frameHeight / 2 : false;
  const notePlace: CSSProperties | undefined = spot && (below
    ? { top: spot.top + spot.height + GAP }
    : { bottom: spot.frameHeight - spot.top + GAP });

  return <div ref={layer} className={'guide-layer' + (spot ? '' : ' guide-layer-dim')}>
    {step && <>
      {spot && <button type="button" className="guide-spot" aria-label={'Tap here: ' + step.title} onClick={next}
        style={{ transform: 'translate3d(' + spot.left + 'px, ' + spot.top + 'px, 0)', width: spot.width, height: spot.height }}>
        <span className="guide-tap" style={below ? { top: '100%' } : { bottom: '100%' }} aria-hidden="true">Tap here</span>
      </button>}
      <section key={step.id} className={'guide-note' + (spot ? '' : ' guide-note-center')} style={notePlace}
        role="dialog" aria-modal="true" aria-labelledby="guide-title" aria-describedby="guide-body">
        <header>
          <span className="guide-icon"><CloverIcon name={step.icon} /></span>
          <div>
            <p className="guide-eyebrow">✦ First steps · {index + 1} of {visible.length}</p>
            <h2 id="guide-title">{step.title}</h2>
          </div>
        </header>
        <p id="guide-body">{step.body}</p>
        <ol className="guide-dots" aria-hidden="true">
          {visible.map((item, at) => <li key={item.id} data-state={at === index ? 'current' : at < index ? 'done' : undefined} />)}
        </ol>
        <footer ref={primary}>
          {last
            ? <>
              <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onClose}>Explore on my own</ExpressivePressable>
              <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
                onPress={() => { onClose(); onPlay(); }}>Play vs bots</ExpressivePressable>
            </>
            : <>
              <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onClose}>Skip tour</ExpressivePressable>
              <ExpressivePressable className="clover-button clover-primary" feedback="tap" onPress={next}>Next ›</ExpressivePressable>
            </>}
        </footer>
      </section>
    </>}
  </div>;
}
