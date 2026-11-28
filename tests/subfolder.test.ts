import { expect, test } from 'bun:test';
import { browserInvite } from '../src/features/online/helpers/invite';
import { asset } from '../src/shared/helpers/asset';

test('resolves public files under the served base path', () => {
  expect(asset('/art/crimson.webp', '/')).toBe('/art/crimson.webp');
  expect(asset('/art/crimson.webp', '/donke/')).toBe('/donke/art/crimson.webp');
  expect(asset('sample-match.json', '/donke/')).toBe('/donke/sample-match.json');
});

test('reads invite paths below a subfolder and at the root', () => {
  const read = (pathname: string) => browserInvite({ pathname, search: '' }, '/donke/');
  expect(read('/donke/join/Ab3_-x9Z')).toBe('Ab3_-x9Z');
  expect(read('/join/Ab3_-x9Z')).toBe('Ab3_-x9Z');
  expect(read('/other/join/Ab3_-x9Z')).toBe('');
  expect(browserInvite({ pathname: '/donke/', search: '?invite=Ab3_-x9Z' }, '/donke/')).toBe('Ab3_-x9Z');
});
