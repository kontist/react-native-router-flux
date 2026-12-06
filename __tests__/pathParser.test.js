import pathParser from '../src/pathParser';

test('parses the first matching deep link and ignores its query string', () => {
  expect(pathParser('/profile/42?tab=about', ['/home/', '/profile/:id/', '/:section/:id/'])).toEqual({
    path: '/profile/:id/',
    params: { id: '42' },
  });
});

test('does not match a URL with extra path segments', () => {
  expect(pathParser('/profile/42/extra', ['/profile/:id'])).toBeUndefined();
});

test('preserves a literal hyphen before an optional param', () => {
  expect(pathParser('/file-/', ['/file-:id?'])).toEqual({
    path: '/file-:id?',
    params: { id: undefined },
  });
});

test('splits two params at the first hyphen after a nonempty value', () => {
  const path = '/posts/:id-:slug';
  expect(pathParser('/posts/42-summer-sale', [path])).toEqual({
    path,
    params: { id: '42', slug: 'summer-sale' },
  });
  expect(pathParser('/posts/--sale', [path])).toEqual({
    path,
    params: { id: '-', slug: 'sale' },
  });
});

test('preserves the slash before an optional param followed by a literal suffix', () => {
  const path = '/reports/:year?.json';
  expect(pathParser('/reports/.json', [path])).toEqual({ path, params: { year: undefined } });
  expect(pathParser('/reports/2025.json', [path])).toEqual({ path, params: { year: '2025' } });
  expect(pathParser('/reports.json', [path])).toBeUndefined();
});

test('allows slashes but not dots in a standalone terminal dot-prefixed param', () => {
  const path = '/download.:key';
  expect(pathParser('/download.images/logo', [path])).toEqual({ path, params: { key: 'images/logo' } });
  expect(pathParser('/download.images/logo.png', [path])).toBeUndefined();
});

test('preserves an explicit pattern equal to the default dot-prefixed pattern', () => {
  const path = String.raw`/download.:key([^\./]+?)`;
  expect(pathParser('/download.images', [path])).toEqual({ path, params: { key: 'images' } });
  expect(pathParser('/download.images/logo', [path])).toBeUndefined();
});
