import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { browserInvite, roomInviteUrl } from '../src/features/online/helpers/invite';
import { asset } from '../src/shared/helpers/asset';

test('resolves public files under the served base path', () => {
  expect(asset('/art/crimson.webp', '/')).toBe('/art/crimson.webp');
  expect(asset('/art/crimson.webp', '/donke/')).toBe('/donke/art/crimson.webp');
  expect(asset('sample-match.json', '/donke/')).toBe('/donke/sample-match.json');
});

test.each(['/', '/donke/'])('font preloads match their stylesheet URLs at %s', base => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replaceAll('%BASE_URL%', base);
  const page = new URL(base + 'join/Ab3_-x9Z', 'https://play.example.com');
  const stylesheetPath = html.match(/rel="stylesheet" href="([^"]*\/fonts\/faces-v\d+\.css)"/)?.[1];
  expect(stylesheetPath).toBe(asset('fonts/faces-v1.css', base));
  const stylesheet = readFileSync(new URL('../public/fonts/faces-v1.css', import.meta.url), 'utf8');
  const fonts = [...stylesheet.matchAll(/src: url\("([^"]+)"\)/g)]
    .map(([, path]) => new URL(path!, new URL(stylesheetPath!, page)).pathname);
  const preloads = [...html.matchAll(/rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin/g)]
    .map(([, path]) => new URL(path!, page).pathname);
  expect(fonts).toHaveLength(4);
  expect(preloads).toHaveLength(2);
  expect(preloads).toEqual(fonts.filter(path => /-latin-v\d+\.woff2$/.test(path)));
  expect(fonts.every(path => path.startsWith(asset('fonts/', base)))).toBe(true);
});

test('reads invite paths below a subfolder and at the root', () => {
  const read = (pathname: string) => browserInvite({ pathname, search: '' }, '/donke/');
  expect(read('/donke/join/Ab3_-x9Z')).toBe('Ab3_-x9Z');
  expect(read('/join/Ab3_-x9Z')).toBe('Ab3_-x9Z');
  expect(read('/other/join/Ab3_-x9Z')).toBe('');
  expect(browserInvite({ pathname: '/donke/', search: '?invite=Ab3_-x9Z' }, '/donke/')).toBe('Ab3_-x9Z');
});

test('shares a room invite at the served path using the API public origin', () => {
  const apiUrl = 'https://play.example.com/?invite=Ab3_-x9Z';
  expect(roomInviteUrl(apiUrl, '/')).toBe(apiUrl);

  const shared = new URL(roomInviteUrl(apiUrl, '/donke/'));
  expect(shared.href).toBe('https://play.example.com/donke/?invite=Ab3_-x9Z');
  expect(browserInvite(shared, '/donke/')).toBe('Ab3_-x9Z');
});
