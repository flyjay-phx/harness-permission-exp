import { test } from 'node:test';
import assert from 'node:assert/strict';
import { windComponents } from '../src/wind.js';

test('정면 바람은 옆바람 0', () => assert.deepEqual(windComponents(70, 10, 70), { cross: 0, head: 10 }));
test('직각 바람은 전부 옆바람', () => assert.deepEqual(windComponents(160, 12, 70), { cross: 12, head: 0 }));
test('30도 차이', () => assert.deepEqual(windComponents(100, 10, 70), { cross: 5, head: 9 }));
