// -----------------------------------------------------------------------------
// Service: owns the Pulse client and the last known status, publishes the
// states and fires the scene triggers when the status changes.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { accountIdOf, buildDiscoveredDevices } from './devices/index.js';
import { MODE_FEATURE, MODE_VALUES, panelIds } from './devices/panel.js';
import { ZONE_FEATURE, zoneIds } from './devices/zone.js';
import { PulseClient } from './pulse.js';

const logger = createLogger({ name: 'service' });

// Scene trigger keys, as declared in the manifest `scene_triggers`.
export const TRIGGERS = {
  MODE_CHANGED: 'alarm_mode_changed',
  TRIGGERED: 'alarm_triggered',
  ZONE_CHANGED: 'zone_state_changed',
};

export class AdtService {
  constructor(gladys, { clientFactory = (config) => new PulseClient(config) } = {}) {
    this.gladys = gladys;
    this.clientFactory = clientFactory;
    this.config = null;
    this.client = null;
    this.status = null;
    this.updatedAt = null;
  }

  configure(config) {
    this.config = config;
    this.client = hasCredentials(config) ? this.clientFactory(config) : null;
    this.status = null;
  }

  requireClient() {
    if (!this.client) throw new Error('ADT Pulse credentials are not configured');
    return this.client;
  }

  /** Read the portal, publish the changes. Resolves the new status.
   *  `events: false` publishes the states but fires no scene trigger. */
  async refresh({ events = true } = {}) {
    const next = await this.requireClient().getStatus();
    const previous = this.status;
    this.status = next;
    this.updatedAt = new Date();
    await this.publish(previous, next, events);
    return next;
  }

  async publish(previous, next, events) {
    const { gladys } = this;
    const accountId = accountIdOf(this.config);
    const states = [
      {
        device_feature_external_id: panelIds(gladys, accountId).feature(MODE_FEATURE),
        state: MODE_VALUES[next.mode],
      },
    ];
    for (const zone of next.zones) {
      if (zone.active === null) continue;
      states.push({
        device_feature_external_id: zoneIds(gladys, accountId, zone.id).feature(ZONE_FEATURE),
        state: zone.active ? 1 : 0,
      });
    }
    await gladys.publishChangedStates(states);

    // Events fire on TRANSITIONS only (the core admits 300 events/min), and
    // never for the very first read after a (re)start.
    if (previous === null || !events) return;
    if (previous.mode !== next.mode) {
      await gladys.publishSceneEvent(TRIGGERS.MODE_CHANGED, {
        mode: next.mode,
        previous_mode: previous.mode,
      });
    }
    if (next.triggered && !previous.triggered) {
      await gladys.publishSceneEvent(TRIGGERS.TRIGGERED, { mode: next.mode });
    }
    const before = new Map(previous.zones.map((zone) => [zone.id, zone]));
    for (const zone of next.zones) {
      const old = before.get(zone.id);
      if (!old || old.active === zone.active || zone.active === null) continue;
      await gladys.publishSceneEvent(TRIGGERS.ZONE_CHANGED, {
        device: zoneIds(gladys, accountId, zone.id).device,
        zone: zone.name,
        state: zone.active ? 'active' : 'idle',
      });
    }
    // A widget shows computed rows: ask the core to re-pull it.
    gladys.requestWidgetRefresh('alarm_status');
  }

  /** Arm / disarm, then confirm by reading the portal back. */
  async setMode(mode) {
    const client = this.requireClient();
    logger.info(`Setting the alarm mode to ${mode}`);
    await client.setMode(mode);
    // Read back to confirm. No scene event: a scene bound to the change would
    // loop through the action that just made it.
    return this.refresh({ events: false });
  }

  async discover() {
    const status = this.status ?? (await this.refresh());
    return buildDiscoveredDevices(this.gladys, this.config, status);
  }

  openZones() {
    return (this.status?.zones ?? []).filter((zone) => zone.active === true);
  }
}
