import { socialCommand } from '../api/social';
import type { SocialState } from '../hooks/useSocial';

export function ReportForm({ token, playerId, social }: { token: string; playerId: string; social: SocialState }) {
  const { run, setNotice, busy } = social;
  return <details><summary>Report player</summary>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      void run(async () => {
        setNotice('');
        await socialCommand(token, '/reports', 'POST', {
          player_id: playerId, reason: fields.get('reason'), note: String(fields.get('note') ?? '').trim() || null,
        });
        setNotice('Report submitted.');
      });
    }}>
      <label>Reason<select name="reason"><option value="abuse">Abuse</option><option value="cheating">Cheating</option>
        <option value="afk">Away from game</option><option value="name">Name</option><option value="other">Other</option></select></label>
      <label>Note<input name="note" maxLength={300} /></label>
      <button disabled={busy}>Submit report</button>
    </form>
  </details>;
}
