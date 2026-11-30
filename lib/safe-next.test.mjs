import assert from 'node:assert/strict';
import { safeNext } from './safe-next.ts';

assert.equal(safeNext('/tl'), '/tl');
assert.equal(safeNext('/en/login'), '/en/login');
assert.equal(safeNext(null), '/en');
assert.equal(safeNext('https://evil.example'), '/en');
assert.equal(safeNext('//evil.example/en'), '/en');
assert.equal(safeNext('/english'), '/en');
assert.equal(safeNext('/api/user'), '/en');
console.log('safeNext ok');
