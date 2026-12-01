import { expect, test } from 'vitest';
import { safeNext } from '@/lib/safe-next';

test('safeNext', () => {
  expect(safeNext('/tl')).toBe('/tl');
  expect(safeNext('/en/login')).toBe('/en/login');
  expect(safeNext(null)).toBe('/en');
  expect(safeNext('https://evil.example')).toBe('/en');
  expect(safeNext('//evil.example/en')).toBe('/en');
  expect(safeNext('/english')).toBe('/en');
  expect(safeNext('/api/user')).toBe('/en');
});
