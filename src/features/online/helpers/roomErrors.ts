import { ApiError } from '../../../shared/api/http';

const messages: Record<string, string> = {
  finalists_only: 'Only qualified players can sit at a finals table. Clear every story chapter and earn your online points first.',
  finals_closed: 'The finals are not open. Finals tables run only in the last days of the season.',
};
// A refused join does not say whether the player or the calendar is the reason.
const joinMessage = 'This is a finals table. Only qualified players can join, and only while the finals are open.';
const seatsMessage = 'A finals table seats 2, 3 or 4 players.';

/** Puts a refused create or join in plain words. `finals` marks a request for a new finals table. */
export function explainRoomError(failure: unknown, finals = false) {
  if (!(failure instanceof ApiError)) return failure;
  // A rejected seat count arrives as a bare validation error.
  const message = !finals && failure.code === 'finalists_only' ? joinMessage
    : messages[failure.code ?? ''] ?? (finals && failure.status === 422 ? seatsMessage : undefined);
  return message ? new ApiError(message, failure.status, failure.code) : failure;
}
