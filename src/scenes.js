// -----------------------------------------------------------------------------
// Scene actions, keyed by the `scene_actions` keys of the manifest. Throwing
// fails this action only. Outputs are scalars declared in the manifest.
// -----------------------------------------------------------------------------

import { MODES } from './pulse.js';

export const SCENE_ACTIONS = {
  async set_alarm_mode(service, { fields }) {
    if (!Object.values(MODES).includes(fields.mode)) {
      throw new Error(`Unknown alarm mode: ${fields.mode}`);
    }
    const status = await service.setMode(fields.mode);
    return { mode: status.mode, success: status.mode === fields.mode };
  },

  async refresh_status(service) {
    const status = await service.refresh({ events: false });
    return {
      mode: status.mode,
      open_zones: service.openZones().length,
    };
  },
};
