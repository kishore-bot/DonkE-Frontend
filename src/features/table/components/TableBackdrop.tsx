import { useEffect, useRef, useState } from 'react';
import { asset } from '../../../shared/helpers/asset';
import { BACKDROP_MIN_WIDTH, FADE_MS, backdropFor, type FxName } from '../../../shared/helpers/fxMode';
import { FxClip } from '../../../shared/ui/FxClip';

const wideQuery = `(min-width: ${BACKDROP_MIN_WIDTH}px)`;

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia?.(wideQuery).matches ?? false);
  useEffect(() => {
    const query = window.matchMedia?.(wideQuery);
    if (!query) return;
    const update = () => setWide(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

/**
 * A faint loop behind the felt, matching the led suit. It cross-fades when the
 * suit changes. Narrow screens get the static poster instead.
 */
export function TableBackdrop({ suit }: { suit?: string }) {
  const name = backdropFor(suit);
  const wide = useWide();
  const [outgoing, setOutgoing] = useState<FxName>();
  const current = useRef(name);
  useEffect(() => {
    if (current.current === name) return;
    setOutgoing(current.current);
    current.current = name;
    const timer = window.setTimeout(() => setOutgoing(undefined), FADE_MS * 3);
    return () => window.clearTimeout(timer);
  }, [name]);

  return <div className="fx-backdrop" aria-hidden="true">
    {wide ? <>
      {outgoing && outgoing !== name && <FxClip key={'out-' + outgoing} name={outgoing} mode="loop" className="fx-out" />}
      <FxClip key={name} name={name} mode="loop" className="fx-in" />
    </> : <img className="fx-loop" src={asset(`/videos/fx/${name}.webp`)} alt="" decoding="async" draggable={false} />}
  </div>;
}
