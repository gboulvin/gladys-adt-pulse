// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. Defaults MUST stay consistent with the manifest defaults.
// -----------------------------------------------------------------------------

export const SITES = {
  us: 'https://portal.adtpulse.com',
  ca: 'https://portal-ca.adtpulse.com',
};

export const MIN_POLL_SECONDS = 30;
export const MAX_POLL_SECONDS = 3600;

export const DEFAULT_CONFIG = {
  username: '',
  password: '',
  site: 'us', // 'us' | 'ca'
  // Seconds between two reads of the Pulse portal. The portal is a web
  // scraping target: a gentle default avoids getting the account throttled.
  poll_frequency: 60,
};

/**
 * Merge the user config with the defaults and force the types (a form can
 * send numbers as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const poll = Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency);
  return {
    username: String(raw.username ?? DEFAULT_CONFIG.username).trim(),
    password: String(raw.password ?? DEFAULT_CONFIG.password),
    site: raw.site in SITES ? raw.site : DEFAULT_CONFIG.site,
    poll_frequency: Number.isFinite(poll)
      ? Math.min(MAX_POLL_SECONDS, Math.max(MIN_POLL_SECONDS, poll))
      : DEFAULT_CONFIG.poll_frequency,
  };
}

/** True when the credentials needed to reach the portal are present. */
export function hasCredentials(config) {
  return config.username !== '' && config.password !== '';
}
