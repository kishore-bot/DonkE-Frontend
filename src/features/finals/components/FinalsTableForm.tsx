import { useState } from 'react';
import { cue } from '../../../shared/feedback/cues';
import type { FinalsSeats } from '../../online/types';
import './finals.css';

/** The seat choice and button that open a finals table. Show it only to a qualified player while the finals are open. */
export function FinalsTableForm({ busy, onCreate }: { busy: boolean; onCreate: (seats: FinalsSeats) => void }) {
  const [seats, setSeats] = useState<FinalsSeats>(4);
  return <form className="finals-table-form" aria-label="New finals table" onSubmit={event => {
    event.preventDefault();
    cue('finals-start');
    onCreate(seats);
  }}>
    <label>Finals seats
      <select value={seats} onChange={event => setSeats(Number(event.target.value) as FinalsSeats)}>
        <option value={2}>2 players</option>
        <option value={3}>3 players</option>
        <option value={4}>4 players</option>
      </select>
    </label>
    <button className="clover-button clover-primary" disabled={busy}>Create finals table</button>
  </form>;
}
