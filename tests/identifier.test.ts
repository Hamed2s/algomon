import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanCode, maskIdentifier, parseIdentifier } from '../lib/identifier.ts';

test('every common way of writing an Iranian mobile becomes one stored form', () => {
  for (const raw of ['09123456789', '+989123456789', '989123456789', '00989123456789', '9123456789', '0912 345 6789', '۰۹۱۲۳۴۵۶۷۸۹', '٠٩١٢٣٤٥٦٧٨٩']) {
    assert.deepEqual(parseIdentifier(raw), { channel: 'mobile', value: '+989123456789' }, raw);
  }
});

test('emails are trimmed and lower-cased', () => {
  assert.deepEqual(parseIdentifier('  Sara@Example.COM '), { channel: 'email', value: 'sara@example.com' });
});

test('things that are neither are refused', () => {
  for (const raw of ['', 'sara', 'sara@', 'sara@example', '0812345678', '091234567', '0912345678901', '02112345678']) {
    assert.equal(parseIdentifier(raw), null, raw);
  }
});

test('the address shown back on screen hides its middle', () => {
  assert.equal(maskIdentifier({ channel: 'mobile', value: '+989123456789' }), '0912•••6789');
  assert.equal(maskIdentifier({ channel: 'email', value: 'sara@example.com' }), 's•••@example.com');
});

test('a code typed with Persian digits or spaces still reads as six digits', () => {
  assert.equal(cleanCode('۱۲۳ ۴۵۶'), '123456');
});
