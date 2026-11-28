import type { CSSProperties } from 'react';

export const styles = {
  safeRoot: {
    flex: 1,
  },
  scrollBody: {
    paddingInline: 16,
    paddingBottom: 110,
  },
  heroSub: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.1,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '900',
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
  },
  bodyText: {
    fontSize: 13,
    lineHeight: '20px',
    marginTop: 8,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  centerTrickArena: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBlock: 16,
    gap: 12,
  },
  modalContent: {
    paddingBlock: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
} satisfies Record<string, CSSProperties>;
