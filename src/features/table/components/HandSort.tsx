import { useEffect, useRef, useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';

/**
 * Buttons for the order of the cards in your hand. `collapsed` folds them into
 * one small icon button that opens a popover (Escape or a press outside closes
 * it), for the live table where the hand needs the room.
 */
export function HandSort<Order extends string>({ options, value, onChange, collapsed = false }: {
  options: readonly (readonly [Order, string])[]; value: Order; onChange: (order: Order) => void; collapsed?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', escape); };
  }, [open]);
  const group = <div className="hand-order" role="group" aria-label="Sort hand">
    {options.map(([order, label]) =>
      <ExpressivePressable key={order} className="clover-button" feedback="tap" pressed={order === value}
        onPress={() => { onChange(order); setOpen(false); }}>{label}</ExpressivePressable>)}
  </div>;
  if (!collapsed) return group;
  return <div ref={box} className="hand-sort-pop">
    <ExpressivePressable className="st-round" label="Sort cards" feedback="tap" pressed={open} onPress={() => setOpen(!open)}>
      <svg className="st-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></svg>
    </ExpressivePressable>
    {open && <div className="hand-sort-menu">{group}</div>}
  </div>;
}
