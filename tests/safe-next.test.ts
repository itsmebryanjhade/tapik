import { expect, test } from 'vitest';
import { safeNext } from '@/lib/safe-next';
import { localePath } from '@/lib/locale-path';

test('safeNext', () => {
  expect(safeNext('/')).toBe('/');
  expect(safeNext('/tl')).toBe('/tl');
  expect(safeNext('/settings')).toBe('/settings');
  expect(safeNext('/home')).toBe('/home');
  expect(safeNext('/tl/home')).toBe('/tl/home');
  expect(safeNext('/tl/login?x=1')).toBe('/tl/login?x=1');
  expect(safeNext(null)).toBe('/');
  expect(safeNext('https://evil.example')).toBe('/');
  expect(safeNext('//evil.example')).toBe('/');
  expect(safeNext('/english')).toBe('/');
  expect(safeNext('/api/user')).toBe('/');
});

test('localePath', () => {
  expect(localePath('en')).toBe('/');
  expect(localePath('en', '/settings')).toBe('/settings');
  expect(localePath('tl')).toBe('/tl');
  expect(localePath('tl', '/login')).toBe('/tl/login');
});
