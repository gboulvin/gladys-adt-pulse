// Shared fakes: a Pulse client that never touches the network.
import { AdtService } from '../src/service.js';
import { normalizeConfig } from '../src/config.js';

export const config = normalizeConfig({ username: 'Me@Example.com', password: 'secret' });

export const SNAPSHOT = {
  mode: 'disarmed',
  triggered: false,
  zones: [
    { id: '1', name: 'Front door', kind: 'opening', active: false, status: 'closed' },
    { id: '2', name: 'Hall motion', kind: 'motion', active: false, status: 'no motion' },
  ],
};

export function fakeClient(initial = SNAPSHOT) {
  const client = {
    status: structuredClone(initial),
    modes: [],
    async getStatus() {
      return structuredClone(client.status);
    },
    async setMode(mode) {
      client.modes.push(mode);
      client.status.mode = mode;
    },
  };
  return client;
}

export function makeService(gladys, client = fakeClient()) {
  const service = new AdtService(gladys, { clientFactory: () => client });
  service.configure(config);
  return { service, client };
}
