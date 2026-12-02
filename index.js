// -----------------------------------------------------------------------------
// Entry point: wires the SDK to the ADT Pulse service. Handlers are registered
// BEFORE connect(). The SDK reads GLADYS_HOST_API_URL, GLADYS_INTEGRATION_TOKEN
// and GLADYS_INTEGRATION_SELECTOR from the environment.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { MODE_BY_VALUE } from './src/devices/panel.js';
import { PulseAuthError } from './src/pulse.js';
import { AdtService } from './src/service.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS } from './src/widgets.js';

const gladys = new GladysIntegration();
const service = new AdtService(gladys);
let pollTimer = null;

const MESSAGES = {
  credentials: {
    en: 'Enter your ADT Pulse username and password.',
    fr: "Saisissez l'identifiant et le mot de passe ADT Pulse.",
    de: 'ADT-Pulse-Benutzername und Passwort eingeben.',
    es: 'Introduzca el usuario y la contraseña de ADT Pulse.',
  },
  refused: {
    en: 'ADT Pulse refused the username or password.',
    fr: "ADT Pulse a refusé l'identifiant ou le mot de passe.",
    de: 'ADT Pulse hat Benutzername oder Passwort abgelehnt.',
    es: 'ADT Pulse rechazó el usuario o la contraseña.',
  },
  unreachable: {
    en: 'ADT Pulse is unreachable, retrying.',
    fr: 'ADT Pulse est injoignable, nouvelle tentative.',
    de: 'ADT Pulse ist nicht erreichbar, neuer Versuch.',
    es: 'ADT Pulse no responde, reintentando.',
  },
};

async function reportFailure(err) {
  const message = err instanceof PulseAuthError ? MESSAGES.refused : MESSAGES.unreachable;
  logger.error(`ADT Pulse read failed: ${err.message}`);
  await gladys.setConnectionStatus(false, message).catch(() => {});
}

// One poll: errors are reported in the connection status, never thrown.
async function poll() {
  try {
    await service.refresh();
    await gladys.setConnectionStatus(true);
  } catch (err) {
    await reportFailure(err);
  }
}

function startPolling() {
  stopPolling();
  if (!hasCredentials(service.config)) {
    gladys.setConnectionStatus(false, MESSAGES.credentials).catch(() => {});
    return;
  }
  poll();
  pollTimer = setInterval(poll, service.config.poll_frequency * 1000);
}

function stopPolling() {
  clearInterval(pollTimer);
  pollTimer = null;
}

// Discovery: list the panel and the zones.
gladys.onScanRequest(async () => {
  await gladys.publishDiscoveredDevices(await service.discover());
});

// Command: the user changes the alarm mode.
gladys.onSetValue(async (device, feature, value) => {
  const mode = MODE_BY_VALUE[value];
  if (!mode) throw new Error(`Unsupported alarm mode value: ${value}`);
  await service.setMode(mode);
});

// Configuration screen button.
gladys.onAction('test_connection', async () => {
  try {
    const status = await service.refresh({ events: false });
    return {
      en: `Connected. ${status.zones.length} sensor(s) found.`,
      fr: `Connecté. ${status.zones.length} capteur(s) trouvé(s).`,
      de: `Verbunden. ${status.zones.length} Sensor(en) gefunden.`,
      es: `Conectado. ${status.zones.length} sensor(es) encontrado(s).`,
    };
  } catch (err) {
    return err instanceof PulseAuthError ? MESSAGES.refused : MESSAGES.unreachable;
  }
});

for (const [key, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(key, (fields) => handler(service, { fields }));
}

for (const [key, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(key, () => widget.get(service));
  gladys.onWidgetAction(key, (actionKey, params) => widget.action(service, { actionKey, params }));
}

gladys.onConfigUpdated(async (newConfig) => {
  service.configure(normalizeConfig(newConfig));
  startPolling();
});

gladys.on('connected', async () => {
  try {
    service.configure(normalizeConfig(await gladys.getConfig()));
    startPolling();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.on('disconnected', stopPolling);

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
  stopPolling();
});

logger.info('Starting the ADT Pulse integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
