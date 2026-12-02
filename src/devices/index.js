// -----------------------------------------------------------------------------
// Device catalog: the panel plus one device per zone found on the portal.
// -----------------------------------------------------------------------------

import { createHash } from 'node:crypto';
import { buildPanel } from './panel.js';
import { buildZone } from './zone.js';

/**
 * Stable id of an ADT account: the portal gives no serial, so it is derived
 * from the (lowercased) username. Hashed to keep the e-mail out of the ids.
 */
export function accountIdOf(config) {
  return createHash('sha256').update(config.username.toLowerCase()).digest('hex').slice(0, 12);
}

/** Discovery payload from a status snapshot (`{ zones }`). */
export function buildDiscoveredDevices(gladys, config, snapshot) {
  const accountId = accountIdOf(config);
  return [
    buildPanel(gladys, accountId),
    ...snapshot.zones.map((zone) => buildZone(gladys, accountId, zone)),
  ];
}
