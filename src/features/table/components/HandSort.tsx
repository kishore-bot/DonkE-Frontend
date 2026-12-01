import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';

/** One-tap buttons for the order of the cards in your hand. */
export function HandSort<Order extends string>({ options, value, onChange }: {
  options: readonly (readonly [Order, string])[]; value: Order; onChange: (order: Order) => void;
}) {
  return <div className="hand-order" role="group" aria-label="Sort hand">
    {options.map(([order, label]) =>
      <ExpressivePressable key={order} className="clover-button" feedback="tap" pressed={order === value}
        onPress={() => onChange(order)}>{label}</ExpressivePressable>)}
  </div>;
}
