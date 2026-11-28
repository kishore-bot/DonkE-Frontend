import { useEffect, useRef, type ReactNode } from 'react';

export function RulesDialog({ visible, onDismiss, children }: {
  visible: boolean; onDismiss: () => void; children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    if (visible && !node.open) node.showModal();
    if (!visible && node.open) node.close();
  }, [visible]);
  return <dialog ref={dialog} className="approved-dialog" aria-label="How to play DonkE"
    onCancel={event => { event.preventDefault(); onDismiss(); }}>
    {children}
  </dialog>;
}
