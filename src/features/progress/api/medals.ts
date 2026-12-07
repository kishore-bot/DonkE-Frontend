import { isDateString, isNonNegativeInteger, isRecord, request } from '../../../shared/api/http';

type Offer = { sku: string; title: string; price: number; owned: boolean };
type Event = { season_id: string; title: string; ends_at: string; redeem_until: string; points: number;
  medals: number; bonus_in: number; character_id: string | null; offers: Offer[] };

function validOffer(value: unknown): value is Offer {
  return isRecord(value) && typeof value.sku === 'string' && typeof value.title === 'string'
    && isNonNegativeInteger(value.price) && typeof value.owned === 'boolean';
}
function validEvent(value: unknown): value is Event {
  return isRecord(value) && typeof value.season_id === 'string' && typeof value.title === 'string'
    && isDateString(value.ends_at) && isDateString(value.redeem_until) && isNonNegativeInteger(value.points)
    && isNonNegativeInteger(value.medals) && isNonNegativeInteger(value.bonus_in)
    && (value.character_id === null || typeof value.character_id === 'string') && Array.isArray(value.offers) && value.offers.every(validOffer);
}
export async function loadMedals(token: string) {
  const data = await request<unknown>('/events/medals', token);
  if (!Array.isArray(data) || !data.every(validEvent)) throw new Error('Could not read the medal shop.');
  return data;
}
export const redeemMedals = (token: string, season: string, sku: string) =>
  request('/events/' + encodeURIComponent(season) + '/offers/' + encodeURIComponent(sku) + '/redeem', token, {});
