import { request } from '../../../shared/api/http';
import { decodeCollection } from '../schemas/collection';

export async function loadCollection(token: string) {
  return decodeCollection(await request<unknown>('/story/collection', token));
}
