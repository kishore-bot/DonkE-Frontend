import { useEffect, useRef, useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { donkeyEmoteArt } from '../../../domain/emotes';
import { asset } from '../../../shared/helpers/asset';
import { canPerform, cosmeticEmoteLabel } from '../../../domain/eventEmotes';
import { usePlayerCatalog } from '../../progress/components/PlayerEquipment';
import { MAX_CHAT } from '../helpers/chatLimit';
import type { Seat, TableFeedEntry, TableSocialCommand } from '../types';

export const tableEmotes: Record<string, string> = {
  gg: 'Good game', clap: 'Applause', fire: 'On fire', namaste: 'Namaste',
  laugh: 'Laugh', think: 'Thinking', donkey: 'Donkey', cry: 'Cry', angry: 'Frustrated',
};

/** A picture for each emote, so the menu reads at a glance. */
export const tableEmoteIcons: Record<string, string> = {
  gg: '🤝', clap: '👏', fire: '🔥', namaste: '🙏', laugh: '😂', think: '🤔', donkey: '🐴', cry: '😢', angry: '😠',
};
/** An emote's picture and name, for the reaction on the table. */
export const emoteLabel = (value: string) => (tableEmoteIcons[value] ? tableEmoteIcons[value] + ' ' : '') + (tableEmotes[value] ?? cosmeticEmoteLabel(value) ?? 'Emote');

export function TableSocial({ feed, seats, character, connected, turnSeconds, error, onSend }: {
  feed: TableFeedEntry[]; seats: Seat[]; character?: string | null; connected: boolean; turnSeconds?: number; error: string;
  onSend: (command: TableSocialCommand) => Promise<boolean>;
}) {
  const catalog = usePlayerCatalog();
  const owned = catalog.data?.filter(item => item.owned && item.slot === 'emote' && item.sku.endsWith(':emote') && canPerform(item.sku, character));
  const [mode, setMode] = useState<'Chat' | 'Emote'>();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState('');
  const [attempted, setAttempted] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const feedBox = useRef<HTMLDivElement>(null);
  const nearEnd = useRef(true);
  useEffect(() => {
    const node = dialog.current;
    if (mode && !node?.open) node?.show();
    if (!mode && node?.open) node.close();
  }, [mode]);
  useEffect(() => {
    if (mode === 'Chat' && feedBox.current && nearEnd.current) feedBox.current.scrollTop = feedBox.current.scrollHeight;
  }, [feed, mode]);

  async function send(command: TableSocialCommand) {
    setSending(true);
    setNotice('');
    setAttempted(true);
    try {
      if (await onSend(command)) {
        if (command.action === 'chat') setDraft('');
        else setMode(undefined);
        setNotice(command.action === 'chat' ? 'Message sent.' : 'Emote sent.');
      }
    } finally { setSending(false); }
  }

  function open(next: 'Chat' | 'Emote') {
    setNotice('');
    setAttempted(false);
    nearEnd.current = true;
    setMode(next);
  }

  return <>
    <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" onPress={() => open('Emote')}><CloverIcon name="emote" />Emote</ExpressivePressable>
    <ExpressivePressable className="arena-control arena-icon-action" feedback="tap" onPress={() => open('Chat')}><CloverIcon name="chat" />Chat</ExpressivePressable>
    <dialog ref={dialog} className="arena-dialog arena-popover" aria-label={mode === 'Emote' ? 'Table emotes' : 'Table chat'}
      onCancel={event => { event.preventDefault(); setMode(undefined); }} onKeyDown={event => { if (event.key === 'Escape') setMode(undefined); }}>
      {mode && <div className="arena-modal">
        <header className="arena-modal-heading"><h2>{mode === 'Chat' ? 'Table chat' : 'Table emotes'}</h2>
          <ExpressivePressable className="arena-control" feedback="tap" onPress={() => setMode(undefined)}>Close</ExpressivePressable>
        </header>
        {turnSeconds !== undefined && <p className="arena-modal-clock">Your turn · {turnSeconds}s left</p>}
        {mode === 'Chat' ? <>
          <div className="arena-feed" ref={feedBox} role="log" aria-label="Recent table activity" tabIndex={0} onScroll={event => {
            const box = event.currentTarget;
            nearEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight <= 24;
          }}>
            {feed.length ? <ul>{feed.map(item => <li key={item.id}><strong>{seats[item.seat]?.display_name ?? 'Seat ' + (item.seat + 1)}</strong>
              {' · '}{item.kind === 'chat' ? item.value : tableEmotes[item.value] ?? cosmeticEmoteLabel(item.value) ?? 'Emote'}</li>)}</ul> : <p>No table messages yet.</p>}
          </div>
          <form className="arena-chat-form" onSubmit={event => {
            event.preventDefault();
            if (connected && !sending && draft.trim()) void send({ action: 'chat', text: draft.trim() });
          }}>
            <label><span>Message</span><input value={draft} maxLength={MAX_CHAT} disabled={sending || !connected}
              onChange={event => setDraft(event.target.value)} /></label>
            <button className="arena-control" disabled={!connected || sending || !draft.trim()}>Send</button>
          </form>
        </> : <>{!!owned?.length && <section aria-label="Collected emotes"><h3>Collected emotes</h3>
          <div className="arena-emotes">{owned.map(item =>
            <ExpressivePressable key={item.sku} className="arena-control" label={cosmeticEmoteLabel(item.sku) ?? item.label} disabled={!connected || sending} feedback="tap"
              onPress={() => void send({ action: 'emote', emote: item.sku })}>{donkeyEmoteArt(item.sku)
              ? <><img className="emote-art" src={asset(donkeyEmoteArt(item.sku)!)} alt="" /><small>{cosmeticEmoteLabel(item.sku) ?? item.label}</small></>
              : cosmeticEmoteLabel(item.sku) ?? item.label}</ExpressivePressable>)}</div>
          </section>}
          {catalog.error && <button onClick={catalog.refresh}>Retry collected emotes</button>}
          <div className="arena-emotes emote-grid">{Object.entries(tableEmotes).map(([emote, label]) =>
          <ExpressivePressable className="arena-control emote-tile" key={emote} label={label} disabled={!connected || sending} feedback="tap"
            onPress={() => void send({ action: 'emote', emote })}><span className="emote-glyph" aria-hidden="true">{tableEmoteIcons[emote]}</span><small>{label}</small></ExpressivePressable>)}</div></>}
        {!connected && <p role="status">Reconnect to send messages or emotes.</p>}
        {attempted && error ? <p role="alert">{error}</p> : notice && <p role="status">{notice}</p>}
      </div>}
    </dialog>
  </>;
}
