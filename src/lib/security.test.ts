import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEmail, sanitizeText, validatePassword, createSafeErrorMessage } from './security';

test('normalizeEmail trims and lowercases addresses', () => {
  assert.equal(normalizeEmail('  AMINA@SickleCare.NG  '), 'amina@sicklecare.ng');
});

test('sanitizeText strips markup and trims whitespace', () => {
  assert.equal(sanitizeText('  Hello <script>alert(1)</script> world  '), 'Hello world');
});

test('validatePassword enforces a strong minimum', () => {
  const weak = validatePassword('password');
  assert.equal(weak.valid, false);
  assert.ok(weak.reasons.length > 0);

  const strong = validatePassword('Warrior2026!');
  assert.equal(strong.valid, true);
  assert.deepEqual(strong.reasons, []);
});

test('createSafeErrorMessage hides raw implementation details', () => {
  assert.equal(createSafeErrorMessage('Database unavailable'), 'We could not complete that request. Please try again.');
});
