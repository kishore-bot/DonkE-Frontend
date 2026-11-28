import type { TableTheme } from '../../shared/theme/tableThemes';
import { Block } from '../../shared/ui/Block';
import { CredActionButton } from '../../shared/ui/CredActionButton';
import { CredGlassCard } from '../../shared/ui/CredGlassCard';
import { Text } from '../../shared/ui/Text';
import { styles } from '../styles/styles';
import { RulesDialog } from './RulesDialog';

export function RulesModal({ theme, visible, onDismiss }: {
  theme: TableTheme; visible: boolean; onDismiss: () => void;
}) {
  return (
    <RulesDialog visible={visible} onDismiss={onDismiss}>
      <Block style={styles.modalContent}>
        <CredGlassCard theme={theme} highlighted style={{ width: '90%' }}>
          <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
            How to play DonkE
          </Text>
          <Text style={[styles.bodyText, { color: theme.textMuted, marginTop: 10 }]}>
            1. Player with Ace of Spades (A♠) leads the first trick.{'\n'}
            2. Everyone must follow the led suit if they have it.{'\n'}
            3. Strike. If you have no cards of the led suit, play any
            other suit. The highest card of the led suit picks up the
            entire center pile!{'\n'}
            4. Empty your hand to escape. The last player holding cards is the
            Donkey.
          </Text>
          <Block style={{ marginTop: 16 }}>
            <CredActionButton theme={theme} title="Got it" onPress={onDismiss} />
          </Block>
        </CredGlassCard>
      </Block>
    </RulesDialog>
  );
}
