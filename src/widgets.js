// -----------------------------------------------------------------------------
// Dashboard widget: the alarm status and its three shortcuts.
// -----------------------------------------------------------------------------

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { MODES } from './pulse.js';

export const ALARM_STATUS_WIDGET = 'alarm_status';

const ACTIONS = { DISARM: 'disarm', HOME: 'arm_home', AWAY: 'arm_away' };
const MODE_BY_ACTION = {
  [ACTIONS.DISARM]: MODES.DISARMED,
  [ACTIONS.HOME]: MODES.HOME,
  [ACTIONS.AWAY]: MODES.AWAY,
};

const MODE_LABEL = {
  [MODES.DISARMED]: {
    en: 'Disarmed',
    fr: 'Désarmée',
    de: 'Unscharf',
    es: 'Desarmada',
  },
  [MODES.HOME]: {
    en: 'Armed (home)',
    fr: 'Armée (présence)',
    de: 'Scharf (zuhause)',
    es: 'Armada (en casa)',
  },
  [MODES.AWAY]: {
    en: 'Armed (away)',
    fr: 'Armée (absence)',
    de: 'Scharf (abwesend)',
    es: 'Armada (ausente)',
  },
};

const button = (key, style, icon, label) => ({
  type: 'button',
  label,
  icon,
  style,
  action: { key },
});

export const WIDGETS = {
  [ALARM_STATUS_WIDGET]: {
    async get(service) {
      const status = service.status;
      if (!status) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: {
                en: 'No data yet: check the credentials in the integration configuration.',
                fr: "Pas encore de données : vérifiez les identifiants dans la configuration de l'intégration.",
                de: 'Noch keine Daten: Zugangsdaten in der Konfiguration der Integration prüfen.',
                es: 'Aún no hay datos: compruebe las credenciales en la configuración de la integración.',
              },
            },
          ],
        };
      }
      const open = service.openZones();
      return {
        ttl_seconds: 120,
        components: [
          {
            type: 'status',
            items: [
              {
                label: { en: 'Alarm', fr: 'Alarme', de: 'Alarm', es: 'Alarma' },
                icon: 'shield',
                value: MODE_LABEL[status.mode],
                color: status.triggered
                  ? WIDGET_COLORS.DANGER
                  : status.mode === MODES.DISARMED
                    ? WIDGET_COLORS.NEUTRAL
                    : WIDGET_COLORS.SUCCESS,
              },
              {
                label: {
                  en: 'Open or active sensors',
                  fr: 'Capteurs ouverts ou actifs',
                  de: 'Offene oder aktive Sensoren',
                  es: 'Sensores abiertos o activos',
                },
                icon: 'door-open',
                value: open.length > 0 ? open.map((zone) => zone.name).join(', ') : '0',
                color: open.length > 0 ? WIDGET_COLORS.WARNING : WIDGET_COLORS.SUCCESS,
              },
            ],
          },
          button(ACTIONS.AWAY, 'primary', 'lock', {
            en: 'Arm (away)',
            fr: 'Armer (absence)',
            de: 'Scharf (abwesend)',
            es: 'Armar (ausente)',
          }),
          button(ACTIONS.HOME, 'secondary', 'home', {
            en: 'Arm (home)',
            fr: 'Armer (présence)',
            de: 'Scharf (zuhause)',
            es: 'Armar (en casa)',
          }),
          button(ACTIONS.DISARM, 'secondary', 'unlock', {
            en: 'Disarm',
            fr: 'Désarmer',
            de: 'Unscharf schalten',
            es: 'Desarmar',
          }),
        ],
      };
    },

    async action(service, { actionKey }) {
      const mode = MODE_BY_ACTION[actionKey];
      if (!mode) throw new Error(`Unknown widget action: ${actionKey}`);
      await service.setMode(mode);
      return MODE_LABEL[mode];
    },
  },
};

/** Ask the core to re-pull every widget now. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) gladys.requestWidgetRefresh(key);
}
