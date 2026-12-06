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
