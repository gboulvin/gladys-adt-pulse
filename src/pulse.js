// -----------------------------------------------------------------------------
// Minimal ADT Pulse cloud client.
//
// ADT Pulse has no public API: like the Home Assistant integration, this talks
// to the web portal (sign in, read the summary page, send an arm command).
// The HTTP layer is injectable (`fetchImpl`) so the tests never use the network.
// Never log the password nor the session cookies.
// -----------------------------------------------------------------------------

import { SITES } from './config.js';

export const MODES = { DISARMED: 'disarmed', HOME: 'home', AWAY: 'away' };

// What the portal's arm endpoint calls each mode.
const ARM_PARAM = { [MODES.DISARMED]: 'off', [MODES.HOME]: 'stay', [MODES.AWAY]: 'away' };

const MAX_REDIRECTS = 5;

// `fetch` alone waits up to 5 minutes for a silent server: every request
// gives up after this delay.
export const REQUEST_TIMEOUT_MS = 15_000;

export class PulseAuthError extends Error {
  constructor(message = 'ADT Pulse refused the credentials') {
    super(message);
    this.name = 'PulseAuthError';
  }
}

const decode = (text) =>
  text
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

/** Arm state and alarm flag from the summary page banner. */
export function parseMode(html) {
  const banner = decode(
    html.match(/class="p_boldNormalTextLarge"[^>]*>([\s\S]*?)<\/span>/i)?.[1] ?? '',
  ).toLowerCase();
  let mode = null;
  if (banner.includes('disarmed')) mode = MODES.DISARMED;
  else if (/armed\s+(stay|night|home)/.test(banner)) mode = MODES.HOME;
  else if (banner.includes('armed')) mode = MODES.AWAY;
  return { mode, triggered: /\balarm\b/.test(banner) && !banner.includes('disarmed') };
}

// Zone status words of the portal, split into "quiet" and "active".
const QUIET = /\b(closed|no motion|ok|okay|idle|normal|clear)\b/;
const ACTIVE = /\b(open|motion|tripped|alarm|detected|smoke|water|trouble)\b/;

function zoneKind(name) {
  if (/motion|pir|movement/i.test(name)) return 'motion';
  if (/smoke|fire|heat/i.test(name)) return 'smoke';
  return 'opening';
}

/** Zones (sensors) listed on the summary page. */
export function parseZones(html) {
  const zones = [];
  for (const [row] of html.matchAll(/<tr[^>]*class="[^"]*p_listRow[^"]*"[^>]*>[\s\S]*?<\/tr>/gi)) {
    const id = row.match(/zone[-_=]?(\d+)/i)?.[1];
    const name = decode(row.match(/p_deviceNameText[^>]*>([\s\S]*?)<\/a>/i)?.[1] ?? '');
    if (!id || !name) continue;
    const status = decode(
      row.match(/class="[^"]*(?:devStat|p_grayNormalText)[^"]*"[^>]*>([\s\S]*?)<\//i)?.[1] ?? '',
    ).toLowerCase();
    let active = null;
    if (QUIET.test(status)) active = false;
    else if (ACTIVE.test(status)) active = true;
    zones.push({ id, name, kind: zoneKind(name), active, status });
  }
  return zones;
}

export class PulseClient {
  constructor({ username, password, site = 'us' }, fetchImpl = globalThis.fetch) {
    this.username = username;
    this.password = password;
    this.base = SITES[site] ?? SITES.us;
    this.fetch = fetchImpl;
    this.cookies = new Map();
    this.loggedIn = false;
  }

  // Follow the redirects by hand to keep the cookie jar up to date.
  async request(path, init = {}) {
    let url = path.startsWith('http') ? path : `${this.base}${path}`;
    let method = init.method ?? 'GET';
    let body = init.body;
    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const headers = { 'User-Agent': 'Mozilla/5.0 (Gladys integration)', ...init.headers };
      if (this.cookies.size > 0) {
        headers.Cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join('; ');
      }
      const res = await this.fetch(url, {
        method,
        body,
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      for (const line of res.headers.getSetCookie?.() ?? []) {
        const [pair] = line.split(';');
        const eq = pair.indexOf('=');
        if (eq > 0) this.cookies.set(pair.slice(0, eq).trim(), pair.slice(eq + 1));
      }
      const location = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && location) {
        url = new URL(location, url).toString();
        method = 'GET';
        body = undefined;
        continue;
      }
      if (!res.ok) throw new Error(`ADT Pulse answered HTTP ${res.status}`);
      return { url, html: await res.text() };
    }
    throw new Error('ADT Pulse redirected too many times');
  }

  async login() {
    this.cookies.clear();
    this.loggedIn = false;
    const form = new URLSearchParams({
      usernameForm: this.username,
      passwordForm: this.password,
      sun: 'yes',
      networkid: '',
      fingerprint: '',
    });
    const { url, html } = await this.request('/myhome/access/signin.jsp?e=ns&partner=adt', {
      method: 'POST',
      body: form.toString(),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    if (/signin\.jsp/i.test(url) || /id="signin_form"|p_signinError/i.test(html)) {
      throw new PulseAuthError();
    }
    this.loggedIn = true;
  }

  // Summary page, signing in first (or again when the session expired).
  async summaryPage() {
    if (!this.loggedIn) await this.login();
    let page = await this.request('/myhome/summary/summary.jsp');
    if (/signin\.jsp/i.test(page.url)) {
      await this.login();
      page = await this.request('/myhome/summary/summary.jsp');
    }
    return page.html;
  }

  /** Current state: `{ mode, triggered, zones }`. */
  async getStatus() {
    const html = await this.summaryPage();
    const { mode, triggered } = parseMode(html);
    if (mode === null) throw new Error('Could not read the alarm state from ADT Pulse');
    this.sat = html.match(/[?&;]sat=([\w-]+)/)?.[1] ?? '';
    this.lastMode = mode;
    return { mode, triggered, zones: parseZones(html) };
  }

  /** Arm or disarm the panel. Resolves once the portal accepted the command. */
  async setMode(mode) {
    if (!(mode in ARM_PARAM)) {
      throw new Error(`Unknown alarm mode: ${mode}`);
    }
    if (this.lastMode === undefined) await this.getStatus();
    const query = new URLSearchParams({
      arm: ARM_PARAM[mode],
      armstate: this.lastMode,
      href: 'rest/adt/ui/client/security/setArmState',
      sat: this.sat ?? '',
    });
    const { html } = await this.request(`/myhome/quickcontrol/armDisarm.jsp?${query}`);
    // The portal refuses to arm over an open zone, with a page asking to force.
    if (/some sensors are open|force arm|sensors? (?:is|are) open/i.test(html)) {
      throw new Error('ADT Pulse refused to arm: a sensor is open');
    }
  }
}
