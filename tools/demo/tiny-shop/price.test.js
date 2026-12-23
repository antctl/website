import { test } from 'node:test';
import assert from 'node:assert/strict';
import { total, applyCode } from './price.js';

test('adds up a basket', () => {
  assert.equal(total([{ price: 2, qty: 3 }, { price: 1, qty: 1 }]), 7);
});

test('SAVE10 takes 10% off', () => {
  assert.equal(applyCode(100, 'SAVE10'), 90);
});
