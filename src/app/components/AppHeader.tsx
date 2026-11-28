import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { asset } from '../../shared/helpers/asset';
import { CloverIcon } from '../../shared/ui/CloverIcon';

export function AppHeader({ showBack, playerName, onHome, onProfile }: {
  showBack: boolean; playerName?: string; onHome: () => void; onProfile: () => void;
}) {
  return <header className="realm-header">
    <div className="realm-brand-group">
      {showBack && <ExpressivePressable className="realm-header-back" label="Home" feedback="tap" onPress={onHome}>‹</ExpressivePressable>}
      <span className="realm-brand"><CloverIcon name="spade" /> DonKE</span>
    </div>
    <ExpressivePressable className="realm-profile" label="Profile" feedback="tap" onPress={onProfile}>
      <img className="realm-profile-glyph" alt="" src={asset('/art/clover-avatar.webp')} />
      <span>{playerName ?? 'Guest'}<small>{playerName ? 'Profile' : 'Player profile'}</small></span>
    </ExpressivePressable>
  </header>;
}
