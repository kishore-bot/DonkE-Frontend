import { expect, test } from 'bun:test';
import { browserInvite } from '../src/features/online/helpers/invite';

test('reads current and legacy browser invites', () => {
  expect(browserInvite({ pathname: '/', search: '?invite=Ab3_-x9Z' })).toBe('Ab3_-x9Z');
  expect(browserInvite({ pathname: '/join/Ab3_-x9Z', search: '' })).toBe('Ab3_-x9Z');
  expect(browserInvite({ pathname: '/join/Ab3_-x9Z', search: '?invite=bad' })).toBe('');
  expect(browserInvite({ pathname: '/join/Ab3_-x9Z/other', search: '' })).toBe('');
});
