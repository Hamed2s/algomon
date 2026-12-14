import test from 'node:test';
import assert from 'node:assert/strict';
import { fa, faAmount, faGroup } from '../lib/fa.ts';

test('Persian digits and decimal mark', () => {
  assert.equal(fa(2024), '۲۰۲۴');
  assert.equal(fa('4.8'), '۴٫۸');
});

test('rial amounts are grouped in threes', () => {
  assert.equal(faGroup(54000000), '۵۴٬۰۰۰٬۰۰۰');
  assert.equal(faGroup(999), '۹۹۹');
});

test('tether amounts drop needless decimals', () => {
  assert.equal(faAmount(54), '۵۴');
  assert.equal(faAmount(12.5), '۱۲٫۵');
});
