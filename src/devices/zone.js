// -----------------------------------------------------------------------------
// Devices: the sensors (zones) of the ADT system, read-only binary features.
// The platform id is the zone number given by the portal, prefixed by the
// account id so two accounts never collide.
// -----------------------------------------------------------------------------

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';

export const ZONE_TYPE = 'zone';
export const ZONE_FEATURE = 'state';

const CATEGORY_BY_KIND = {
  opening: DEVICE_FEATURE_CATEGORIES.OPENING_SENSOR,
  motion: DEVICE_FEATURE_CATEGORIES.MOTION_SENSOR,
  smoke: DEVICE_FEATURE_CATEGORIES.SMOKE_SENSOR,
};

export function zoneIds(gladys, accountId, zoneId) {
  return gladys.externalIds(ZONE_TYPE, `${accountId}-${zoneId}`);
}

export function buildZone(gladys, accountId, zone) {
  const ids = zoneIds(gladys, accountId, zone.id);
  const smoke = zone.kind === 'smoke';
  return {
    name: zone.name,
    external_id: ids.device,
    features: [
      {
        name: zone.name,
        external_id: ids.feature(ZONE_FEATURE),
        category: CATEGORY_BY_KIND[zone.kind] ?? CATEGORY_BY_KIND.opening,
        type: smoke
          ? DEVICE_FEATURE_TYPES.SMOKE_SENSOR.CONTAMINATION_STATE
          : DEVICE_FEATURE_TYPES.SENSOR.BINARY,
        min: 0,
        max: 1,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}
