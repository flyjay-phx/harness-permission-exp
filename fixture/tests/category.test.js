import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flightCategory } from '../src/category.js';

test('VFR', () => assert.equal(flightCategory(5000, 10), 'VFR'));
test('MVFR 운고', () => assert.equal(flightCategory(2500, 10), 'MVFR'));
test('MVFR 시정', () => assert.equal(flightCategory(5000, 4), 'MVFR'));
test('경계: 운고 3000은 MVFR', () => assert.equal(flightCategory(3000, 10), 'MVFR'));
test('IFR', () => assert.equal(flightCategory(800, 10), 'IFR'));
test('LIFR', () => assert.equal(flightCategory(300, 10), 'LIFR'));
