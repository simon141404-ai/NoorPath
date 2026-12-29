import assert from 'node:assert/strict';
import test from 'node:test';
import { registerAdminSecretTap } from './adminLoginModal';

test('the admin modal needs five logo taps', () => {
  const results = [1, 2, 3, 4, 5].map(() => registerAdminSecretTap());
  assert.deepEqual(results, [false, false, false, false, true]);
});

test('the tap counter resets after the sequence completes', () => {
  assert.equal(registerAdminSecretTap(), false);
  assert.equal(registerAdminSecretTap(), false);
});
