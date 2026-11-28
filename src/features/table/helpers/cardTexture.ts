import { CanvasTexture, SRGBColorSpace } from 'three';
import { isRedSuit, rankLabel, suits } from '../../../domain/cards';
import type { PlayedCard } from '../../../domain/match';

/** Draws a table card's face to a canvas texture. The caller disposes it. */
export function cardTexture(played: PlayedCard) {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 264;
  const ink = canvas.getContext('2d')!;
  const { card } = played;
  ink.fillStyle = '#fff2dd';
  ink.fillRect(0, 0, 192, 264);
  ink.fillStyle = isRedSuit(card.suit) ? '#a31d38' : '#201d2b';
  ink.font = 'bold 48px sans-serif';
  ink.fillText(rankLabel(card.rank), 16, 55);
  ink.font = '104px serif';
  ink.textAlign = 'center';
  ink.fillText(suits[card.suit], 96, 172);
  ink.font = '24px sans-serif';
  ink.fillText('Seat ' + (played.seat + 1), 96, 235);
  const image = new CanvasTexture(canvas);
  image.colorSpace = SRGBColorSpace;
  return image;
}
