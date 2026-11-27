import { useEffect, useRef } from 'react';

export function mergeStyles(style) {
  return Array.isArray(style) ? Object.assign({}, ...style.flat(Infinity).filter(Boolean)) : style;
}

export function Block({ as: Tag = 'div', style, children }) {
  return <Tag className="approved-block" style={mergeStyles(style)}>{children}</Tag>;
}

export function Text({ style, children }) {
  return <span className="approved-text" style={mergeStyles(style)}>{children}</span>;
}

export function ScrollRegion({ horizontal = false, contentStyle, children }) {
  return <div className={horizontal ? 'approved-scroll approved-scroll-horizontal' : 'approved-scroll'}>
    <div className="approved-block approved-scroll-content" style={mergeStyles(contentStyle)}>{children}</div>
  </div>;
}

export function RulesDialog({ visible, onDismiss, children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    if (visible && !node.open) node.showModal();
    if (!visible && node.open) node.close();
  }, [visible]);
  return <dialog ref={dialog} className="approved-dialog" aria-label="How to play DonkE"
    onCancel={event => { event.preventDefault(); onDismiss(); }}>
    {children}
  </dialog>;
}
