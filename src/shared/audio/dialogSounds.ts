import { playSound } from './sfx';

/**
 * Every dialog gets an open and a close sound, without each one wiring it:
 * the browser sets or removes the `open` attribute for show and close alike.
 */
export function watchDialogs() {
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (!(record.target instanceof HTMLDialogElement) || record.target.hasAttribute('data-touch-sound')) continue;
      const open = record.target.hasAttribute('open');
      if (open !== (record.oldValue !== null)) playSound(open ? 'open' : 'close');
    }
  });
  observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'], attributeOldValue: true });
  return () => observer.disconnect();
}
