import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredActionButton } from '../../shared/ui/CredActionButton';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { ScrollRegion } from '../../shared/ui/ScrollRegion';
import { Text } from '../../shared/ui/Text';
import { ChoiceChips } from '../components/ChoiceChips';
import { styles } from '../styles/styles';

export const BOT_LEVELS = ['Easy', 'Medium', 'Hard'] as const;
export type BotLevel = (typeof BOT_LEVELS)[number];

export function PracticeSetupScreen({ theme, seats, onSeats, botLevel, onBotLevel, onStart }: {
  theme: TableTheme; seats: number; onSeats: (seats: number) => void;
  botLevel: BotLevel; onBotLevel: (level: BotLevel) => void; onStart: () => void;
}) {
  return (
    <ScrollRegion contentStyle={styles.scrollBody}>
      <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
        Practice setup
      </Text>
      <Text style={[styles.cardSub, { color: theme.textMuted }]}>
        Authoritative Rust rules engine
      </Text>

      <CredGlassCard theme={theme} style={{ marginTop: 16 }}>
        <Text style={[styles.sectionEyebrow, { color: theme.textMuted }]}>
          TOTAL SEATS
        </Text>
        <ChoiceChips theme={theme} options={[3, 4, 5]} selected={seats} onSelect={onSeats}
          title={count => <>{count} Seats</>} hint={count => <>You + {count - 1} bots</>} />

        <Text style={[styles.sectionEyebrow, { color: theme.textMuted, marginTop: 18 }]}>
          BOT DIFFICULTY
        </Text>
        <ChoiceChips theme={theme} options={BOT_LEVELS} selected={botLevel} onSelect={onBotLevel} title={level => level} />
      </CredGlassCard>

      <Block style={{ marginTop: 22 }}>
        <CredActionButton
          theme={theme}
          title="Start practice"
          subtitle={`You + ${seats - 1} bots · ${botLevel} AI`}
          onPress={onStart}
        />
      </Block>
    </ScrollRegion>
  );
}
