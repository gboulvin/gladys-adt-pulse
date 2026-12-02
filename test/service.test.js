import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { MODE_BY_VALUE } from '../src/devices/panel.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { TRIGGERS } from '../src/service.js';
import { config, makeService, SNAPSHOT } from './fixtures.js';

test('Gladys accepts the discovery payload, with every column it needs', async () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config, SNAPSHOT);
  await gladys.publishDiscoveredDevices(devices);
  assert.equal(gladys.fake.discoveredDevices.length, 3);
  for (const feature of devices.flatMap((d) => d.features)) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
    assert.ok(feature.min <= feature.max);
  }
});

test('external ids do not leak the username and are stable', () => {
  const gladys = createFakeGladys();
  const a = buildDiscoveredDevices(gladys, config, SNAPSHOT);
  const b = buildDiscoveredDevices(gladys, { ...config, username: 'ME@example.com' }, SNAPSHOT);
  assert.deepEqual(
    a.map((d) => d.external_id),
    b.map((d) => d.external_id),
  );
  assert.ok(!a[0].external_id.toLowerCase().includes('example'));
});

test('the first refresh publishes states and fires no event', async () => {
  const gladys = createFakeGladys();
  const { service } = makeService(gladys);
  await service.refresh();
  assert.equal(gladys.fake.states.length, 3);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('transitions fire mode, alarm and zone triggers once', async () => {
  const gladys = createFakeGladys();
  const { service, client } = makeService(gladys);
  await service.refresh();
  client.status.mode = 'away';
  client.status.triggered = true;
  client.status.zones[0].active = true;
  await service.refresh();
  const keys = gladys.fake.sceneEvents.map((e) => e.key);
  assert.deepEqual(keys, [TRIGGERS.MODE_CHANGED, TRIGGERS.TRIGGERED, TRIGGERS.ZONE_CHANGED]);
  assert.equal(gladys.fake.sceneEvents[0].data.previous_mode, 'disarmed');
  assert.equal(gladys.fake.sceneEvents[2].data.state, 'active');
  await service.refresh();
  assert.equal(gladys.fake.sceneEvents.length, 3, 'no repeat without a change');
});

test('set_alarm_mode arms, reports the result and fires no trigger', async () => {
  const gladys = createFakeGladys();
  const { service, client } = makeService(gladys);
  await service.refresh();
  const out = await SCENE_ACTIONS.set_alarm_mode(service, { fields: { mode: 'home' } });
  assert.deepEqual(out, { mode: 'home', success: true });
  assert.deepEqual(client.modes, ['home']);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  await assert.rejects(SCENE_ACTIONS.set_alarm_mode(service, { fields: { mode: 'x' } }));
});

test('refresh_status returns the mode and the number of open zones', async () => {
  const gladys = createFakeGladys();
  const { service, client } = makeService(gladys);
  client.status.zones[1].active = true;
  assert.deepEqual(await SCENE_ACTIONS.refresh_status(service), {
    mode: 'disarmed',
    open_zones: 1,
  });
});

test('mode values round-trip', () => {
  assert.deepEqual(Object.values(MODE_BY_VALUE), ['disarmed', 'home', 'away']);
});

test('without credentials the service refuses to read', async () => {
  const gladys = createFakeGladys();
  const { service } = makeService(gladys);
  service.configure({ ...config, username: '' });
  await assert.rejects(service.refresh(), /not configured/);
});
