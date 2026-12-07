import { CanvasTexture, SRGBColorSpace } from 'three';
import { isRedSuit, rankLabel, suits } from '../../../domain/cards';
import type { PlayedCard } from '../../../domain/match';

/** High-resolution face for the perspective replay table. The caller disposes the texture. */
export function cardTexture(played: PlayedCard) {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 528;
  const ink = canvas.getContext('2d')!;
  const { card } = played;
  ink.fillStyle = '#fcf9f1';
  ink.fillRect(0, 0, 384, 528);
  ink.strokeStyle = '#c5bdac';
  ink.lineWidth = 3;
  ink.strokeRect(13, 13, 358, 502);
  ink.fillStyle = isRedSuit(card.suit) ? '#a21e40' : '#182238';
  ink.font = 'bold 158px sans-serif';
  ink.fillText(rankLabel(card.rank), 29, 162);
  ink.textAlign = 'right';
  const suit = suits[card.suit] + '\uFE0E';
  ink.font = '78px serif';
  ink.fillText(suit, 350, 104);
  ink.font = '220px serif';
  ink.fillText(suit, 343, 389);
  ink.textAlign = 'left';
  ink.font = 'bold 32px sans-serif';
  ink.fillText('Seat ' + (played.seat + 1), 35, 475);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
