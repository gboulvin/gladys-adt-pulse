import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, hasCredentials, normalizeConfig } from '../src/config.js';

test('normalizeConfig returns the defaults with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims, coerces and clamps', () => {
  const config = normalizeConfig({ username: ' a@b.c ', poll_frequency: '5', site: 'ca' });
  assert.equal(config.username, 'a@b.c');
  assert.equal(config.poll_frequency, 30);
  assert.equal(config.site, 'ca');
  assert.equal(normalizeConfig({ site: 'zz' }).site, 'us');
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 60);
});

test('hasCredentials needs a username and a password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ username: 'a', password: 'b' })), true);
});
