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

const rematchMessages: Record<string, string> = {
  rematch_started: 'That rematch has already started. Go back to the lobby to find a new match.',
  game_not_finished: 'That match is not over yet.',
  game_not_found: 'You were not at that match, so there is no rematch for you.',
};
const finalsRematch = 'This table cannot be rematched here. Season finals tables follow the finals rules, so open a new finals table from the lobby.';

/** Puts a refused rematch in plain words: not at that game (404), finals rules (403 or 409), or already started. */
export function explainRematchError(failure: unknown) {
  if (!(failure instanceof ApiError)) return failure;
  const known = rematchMessages[failure.code ?? ''];
  // A 409 that names its own plain reason (such as being in another room) keeps the server's words.
  const message = known ?? (failure.status === 404 ? rematchMessages.game_not_found
    : failure.status === 403 || (failure.status === 409 && !failure.code?.match(/^(player_busy|room_full|game_in_progress|room_locked)$/)) ? finalsRematch
    : undefined);
  return message ? new ApiError(message, failure.status, failure.code) : failure;
}
