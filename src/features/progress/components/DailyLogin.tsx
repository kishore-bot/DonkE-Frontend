import { playSound } from '../../../shared/audio/sfx';
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { claimDailyLogin } from '../api/progress';
import './daily-reward.css';

/** The soonest the next claim is attempted after a successful one. */
export const MIN_RECLAIM_MS = 60_000;

type Receipt = Awaited<ReturnType<typeof claimDailyLogin>>;
type Result = { token: string; receipt?: Receipt; failed?: boolean };
type DailyLoginState = {
  result?: Result;
  retry: () => void;
  /** Today's reward, newly credited and not yet shown to the player. */
  celebration?: Receipt;
  dismiss: () => void;
};
const DailyLogin = createContext<DailyLoginState>({ retry() {}, dismiss() {} });

export function DailyLoginProvider({ token, children }: { token?: string; children: ReactNode }) {
  const [result, setResult] = useState<Result>();
  const [celebration, setCelebration] = useState<Receipt & { token: string }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!token) return;
    const accountToken = token;
    let current = true;
    let pending = false;
    let due = 0;
    let timer: number | undefined;

    async function collect() {
      if (!current || pending || document.hidden || Date.now() < due) return;
      pending = true;
      try {
        const receipt = await claimDailyLogin(accountToken);
        if (!current) return;
        setResult({ token: accountToken, receipt });
        // Only the claim that credits today's coins is celebrated; later
        // claims the same day return credited: false.
        if (receipt.credited) { setCelebration({ ...receipt, token: accountToken }); playSound('coin'); }
        // A reset at or before the server time (clock skew, a stale receipt)
        // must not fire at once and claim again in a tight loop.
        const delay = Math.max(MIN_RECLAIM_MS, Date.parse(receipt.resets_at) - Date.parse(receipt.server_time));
        due = Date.now() + delay;
        window.clearTimeout(timer);
        timer = window.setTimeout(collect, delay);
      } catch {
        if (current) setResult({ token: accountToken, failed: true });
      } finally {
        pending = false;
      }
    }

    void collect();
    document.addEventListener('visibilitychange', collect);
    window.addEventListener('online', collect);
    window.addEventListener('focus', collect);
    return () => {
      current = false;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', collect);
      window.removeEventListener('online', collect);
      window.removeEventListener('focus', collect);
    };
  }, [token, attempt]);

  return <DailyLogin.Provider value={{ result: result?.token === token ? result : undefined,
    retry: () => setAttempt(value => value + 1),
    celebration: celebration?.token === token ? celebration : undefined,
    dismiss: () => setCelebration(undefined) }}>{children}</DailyLogin.Provider>;
}

export function useLoginRewardReset() {
  return useContext(DailyLogin).result?.receipt?.resets_at;
}

const resetTime = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
const coins = new Intl.NumberFormat().format;

/** "Next reward in 5h 12m", from the server's clock so a wrong phone clock does not matter. */
export function nextRewardIn(receipt: Pick<Receipt, 'server_time' | 'resets_at'>) {
  const minutes = Math.max(1, Math.ceil((Date.parse(receipt.resets_at) - Date.parse(receipt.server_time)) / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? hours + 'h ' + (minutes % 60) + 'm' : minutes + 'm';
}

/** The daily login line on Progress; on home only a failure (with its retry) is shown, since the popup announces success. */
export function DailyLoginStatus({ failuresOnly = false }: { failuresOnly?: boolean }) {
  const { result, retry } = useContext(DailyLogin);
  if (result?.failed) return <div className="realm-notice" role="status">Daily login coins could not be confirmed.{' '}
    <button type="button" onClick={retry}>Retry daily login</button></div>;
  const receipt = result?.receipt;
  if (!receipt || failuresOnly) return null;
  return <p className="realm-notice" role="status">Daily login · {receipt.reward_coins} coins collected today.{' '}
    Next reward at <time dateTime={receipt.resets_at}>{resetTime.format(new Date(receipt.resets_at))}</time>.</p>;
}

/**
 * The once-a-day reward popup. It waits while `paused` (a match or the tour is
 * on screen) and opens when the player is free, then closes on Collect,
 * Escape or a tap outside.
 */
export function DailyRewardPopup({ paused }: { paused: boolean }) {
  const { celebration, dismiss } = useContext(DailyLogin);
  if (!celebration || paused) return null;
  return <DailyRewardDialog receipt={celebration} onClose={dismiss} />;
}

function DailyRewardDialog({ receipt, onClose }: { receipt: Receipt; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    if (!node.open) node.showModal();
    return () => { if (node.open) node.close(); };
  }, []);
  return <dialog ref={dialog} className="daily-reward" aria-labelledby="daily-reward-title"
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="daily-reward-body">
      <div className="daily-reward-burst" aria-hidden="true">
        <span className="daily-reward-rays" />
        <span className="daily-reward-coin"><CloverIcon name="coin" /></span>
      </div>
      <p className="daily-reward-kicker">Daily reward</p>
      <h2 id="daily-reward-title" className="daily-reward-amount">+{coins(receipt.reward_coins)} coins</h2>
      <p className="daily-reward-balance">Balance <strong>{coins(receipt.balance)} coins</strong></p>
      <p className="daily-reward-next"><CloverIcon name="clock" />Next reward in {nextRewardIn(receipt)}</p>
      <ExpressivePressable className="clover-button clover-primary daily-reward-collect" feedback="confirm" onPress={onClose}>
        Collect
      </ExpressivePressable>
    </div>
  </dialog>;
}
