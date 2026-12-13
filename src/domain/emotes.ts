export type EmoteMotion = 'resolve' | 'salute' | 'flourish';
export type SceneEmote = { sku: string | null; title: string; motion: EmoteMotion };

/** The Donkey emotes sold in the store: SKU `donkey-<name>:emote`, picture `art/emotes/donkey-<name>.webp`. */
export const donkeyEmoteNames = ['laugh', 'cry', 'angry', 'thumbsup', 'shock', 'sleep', 'cool', 'gg'] as const;
const donkeyLabels: Record<(typeof donkeyEmoteNames)[number], string> = {
  laugh: 'Donkey laugh', cry: 'Donkey cry', angry: 'Donkey angry', thumbsup: 'Donkey thumbs up',
  shock: 'Donkey shock', sleep: 'Donkey sleep', cool: 'Donkey cool', gg: 'Donkey GG',
};

function donkeyName(sku: string) {
  const name = /^donkey-([a-z]+):emote$/.exec(sku)?.[1];
  return donkeyEmoteNames.find(known => known === name);
}

/** The picture path (under public/) for a Donkey emote SKU, or undefined for any other emote. */
export function donkeyEmoteArt(sku: string) {
  const name = donkeyName(sku);
  return name && '/art/emotes/donkey-' + name + '.webp';
}

export function donkeyEmoteLabel(sku: string) {
  const name = donkeyName(sku);
  return name && donkeyLabels[name];
}
