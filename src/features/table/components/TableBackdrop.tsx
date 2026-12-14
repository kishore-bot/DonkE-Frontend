import { asset } from '../../../shared/helpers/asset';
import '../../../shared/ui/screen-backdrop.css';

/** The Clover arena painting behind the table, at every viewport size. */
export function TableBackdrop() {
  return <div className="screen-bg table-arena-bg" aria-hidden="true">
    <img decoding="async" fetchPriority="high" alt=""
      src={asset('/art/clover-arena-720.webp')}
      srcSet={asset('/art/clover-arena-720.webp') + ' 720w, ' + asset('/art/clover-arena.webp') + ' 1672w'}
      sizes="100vw" />
    <span className="screen-bg-scrim" />
  </div>;
}
