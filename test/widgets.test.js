import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { ALARM_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { makeService } from './fixtures.js';

const widget = WIDGETS[ALARM_STATUS_WIDGET];

test('the content is valid before and after the first read', async () => {
  const gladys = createFakeGladys();
  const { service, client } = makeService(gladys);
  assert.deepEqual(validateWidgetContent(await widget.get(service)), []);
  client.status.zones[0].active = true;
  await service.refresh();
  const content = await widget.get(service);
  assert.deepEqual(validateWidgetContent(content), []);
  const row = content.components[0].items[1];
  assert.equal(row.value, 'Front door');
  assert.equal(row.color, 'warning');
});

test('the buttons arm and disarm, an unknown action throws', async () => {
  const gladys = createFakeGladys();
  const { service, client } = makeService(gladys);
  await service.refresh();
  await widget.action(service, { actionKey: 'arm_away' });
  await widget.action(service, { actionKey: 'disarm' });
  assert.deepEqual(client.modes, ['away', 'disarmed']);
  await assert.rejects(widget.action(service, { actionKey: 'nope' }));
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, [ALARM_STATUS_WIDGET]);
});
