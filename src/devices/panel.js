// -----------------------------------------------------------------------------
// Device: the ADT alarm panel. One per ADT Pulse account.
// Feature `mode` is both read and written: 1 disarmed, 2 armed home (stay),
// 3 armed away.
// -----------------------------------------------------------------------------

import { DEVICE_FEATURE_CATEGORIES, DEVICE_FEATURE_TYPES } from '@gladysassistant/integration-sdk';
import { MODES } from '../pulse.js';

export const PANEL_TYPE = 'panel';
export const MODE_FEATURE = 'mode';

export const MODE_VALUES = { [MODES.DISARMED]: 1, [MODES.HOME]: 2, [MODES.AWAY]: 3 };
export const MODE_BY_VALUE = Object.fromEntries(
  Object.entries(MODE_VALUES).map(([mode, value]) => [value, mode]),
);

export function panelIds(gladys, accountId) {
  return gladys.externalIds(PANEL_TYPE, accountId);
}

export function buildPanel(gladys, accountId) {
  const ids = panelIds(gladys, accountId);
  return {
    name: 'ADT alarm',
    external_id: ids.device,
    features: [
      {
        name: 'Alarm mode',
        external_id: ids.feature(MODE_FEATURE),
        category: DEVICE_FEATURE_CATEGORIES.SIREN,
        type: DEVICE_FEATURE_TYPES.SIREN.ALARM_MODE,
        min: 1,
        max: 3,
        read_only: false,
        has_feedback: true,
        keep_history: true,
      },
    ],
  };
}
