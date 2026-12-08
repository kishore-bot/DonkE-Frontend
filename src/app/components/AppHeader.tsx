import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { asset } from '../../shared/helpers/asset';
import { CloverIcon } from '../../shared/ui/CloverIcon';

import { usePlayerFrame } from '../../features/progress/components/PlayerEquipment';

export function AppHeader({ showBack, playerName, onHome, onProfile }: {
  showBack: boolean; playerName?: string; onHome: () => void; onProfile: () => void;
}) {
  const frame = usePlayerFrame();
  return <header className="realm-header" data-player-frame={frame}>
    <div className="realm-brand-group">
      {showBack && <ExpressivePressable className="realm-header-back" label="Home" feedback="tap" onPress={onHome}>‹</ExpressivePressable>}
      <span className="realm-brand"><CloverIcon name="spade" /> DonKE</span>
    </div>
    <ExpressivePressable className="realm-profile" label="Open player profile" feedback="tap" onPress={onProfile}>
      <img decoding="async" className="realm-profile-glyph" alt="" src={asset('/art/clover-avatar.webp')} />
      <span>{playerName ?? 'Guest'}</span>
    </ExpressivePressable>
  </header>;
}
