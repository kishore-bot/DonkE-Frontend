/** A placeholder in the realm material while a screen's code loads. */
export function ScreenSkeleton({ label }: { label: string }) {
  return <div className="screen-skeleton" role="status" aria-label={label}>
    <span /><span /><span />
  </div>;
}
