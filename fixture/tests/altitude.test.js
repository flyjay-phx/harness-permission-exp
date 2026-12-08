import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pressureAltitude } from '../src/altitude.js';

test('표준 기압이면 비행장 고도와 같음', () => assert.equal(pressureAltitude(1478, 29.92), 1478));
test('기압이 낮으면 기압 고도가 높아짐', () => assert.equal(pressureAltitude(1478, 29.72), 1678));
test('기압이 높으면 기압 고도가 낮아짐', () => assert.equal(pressureAltitude(1478, 30.12), 1278));
