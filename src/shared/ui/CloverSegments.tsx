import { ExpressivePressable } from './ExpressivePressable';

export function CloverSegments<T extends string>({ label, choices, active, onSelect }: {
  label: string; choices: readonly T[]; active: T; onSelect: (choice: T) => void;
}) {
  return <div className="clover-segments" role="group" aria-label={label}>
    {choices.map(choice => <ExpressivePressable key={choice} className="clover-button"
      feedback="tap" pressed={active === choice} onPress={() => onSelect(choice)}>{choice}</ExpressivePressable>)}
  </div>;
}
