import { ExpressivePressable } from '../../shared/ui/ExpressivePressable';
import { asset } from '../../shared/helpers/asset';
import { CloverIcon } from '../../shared/ui/CloverIcon';
import { install, toggleFullscreen, useAppShell } from '../../shared/pwa/app';

import { warm } from '../prefetch';
import { usePlayerFrame } from '../../features/progress/components/PlayerEquipment';

const glyph = {
  install: 'M12 3v11m0 0-4.5-4.5M12 14l4.5-4.5M5 17v3h14v-3',
  enter: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  leave: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
};
const Glyph = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true" className="realm-app-glyph">
  <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
</svg>;

export function AppHeader({ showBack, glassActions, playerName, onHome, onProfile }: {
  showBack: boolean; glassActions: boolean; playerName?: string; onHome: () => void; onProfile: () => void;
}) {
  const frame = usePlayerFrame();
  const shell = useAppShell();
  return <header className="realm-header" data-player-frame={frame}>
    <div className="realm-brand-group">
      {showBack && <ExpressivePressable className="realm-header-back" label="Home" feedback="tap" onPress={onHome}>‹</ExpressivePressable>}
      <span className="realm-brand"><CloverIcon name="spade" /><span className="realm-wordmark">DonKE</span></span>
    </div>
    <div className="realm-header-actions" data-glass={glassActions || undefined}>
      {shell.canInstall && <ExpressivePressable className="realm-app-action" label="Install the DonKE app" feedback="tap" onPress={() => void install()}>
        <Glyph d={glyph.install} /><span>Install</span>
      </ExpressivePressable>}
      {shell.canFullscreen && <ExpressivePressable className="realm-app-action" label={shell.fullscreen ? 'Leave full screen' : 'Full screen'}
        pressed={shell.fullscreen} feedback="tap" onPress={() => void toggleFullscreen()}>
        <Glyph d={shell.fullscreen ? glyph.leave : glyph.enter} />
      </ExpressivePressable>}
      <ExpressivePressable className="realm-profile" label="Open player profile" feedback="tap" onPress={onProfile} onIntent={() => warm('profile')}>
        <img decoding="async" className="realm-profile-glyph" alt="" src={asset('/art/clover-avatar.webp')} />
        <span>{playerName ?? 'Guest'}</span>
      </ExpressivePressable>
    </div>
  </header>;
}
