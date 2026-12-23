import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PulseAuthError, PulseClient, parseMode, parseZones } from '../src/pulse.js';

const SUMMARY = `
<span class="p_boldNormalTextLarge">Armed Away. All Quiet.</span>
<table>
<tr class="p_listRow" id="zone-1"><td><a class="p_deviceNameText">Front door</a></td><td><span class="devStatIcon">Closed</span></td></tr>
<tr class="p_listRow" id="zone-2"><td><a class="p_deviceNameText">Hall motion</a></td><td><span class="devStatIcon">Motion</span></td></tr>
<tr class="p_listRow"><td><a class="p_deviceNameText">No id</a></td></tr>
</table>
<a href="x?sat=abc-123">arm</a>`;

test('parseMode reads the three arm states and the alarm flag', () => {
  const banner = (text) => `<span class="p_boldNormalTextLarge">${text}</span>`;
  assert.equal(parseMode(banner('Disarmed. All Quiet.')).mode, 'disarmed');
  assert.equal(parseMode(banner('Armed Stay. All Quiet.')).mode, 'home');
  assert.equal(parseMode(banner('Armed Away. All Quiet.')).mode, 'away');
  assert.equal(parseMode(banner('Armed Away. Alarm!')).triggered, true);
  assert.equal(parseMode(banner('Disarmed. All Quiet.')).triggered, false);
  assert.equal(parseMode('nothing').mode, null);
});

test('parseZones keeps zones with an id and a name, and maps their state', () => {
  const zones = parseZones(SUMMARY);
  assert.deepEqual(
    zones.map((z) => [z.id, z.name, z.kind, z.active]),
    [
      ['1', 'Front door', 'opening', false],
      ['2', 'Hall motion', 'motion', true],
    ],
  );
});

function fakeFetch(routes) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url, init });
    const route = routes.find((r) => url.includes(r.match));
    const status = route.status ?? 200;
    return {
      status,
      ok: status < 400,
      headers: {
        get: (name) => (name === 'location' ? (route.location ?? null) : null),
        getSetCookie: () => route.cookies ?? [],
      },
      text: async () => route.body ?? '',
    };
  };
  fn.calls = calls;
  return fn;
}

test('getStatus signs in, follows the redirect and parses the summary', async () => {
  const f = fakeFetch([
    {
      match: 'signin.jsp',
      status: 302,
      location: '/myhome/summary/summary.jsp',
      cookies: ['JSESSIONID=abc; Path=/'],
    },
    { match: 'summary.jsp', body: SUMMARY },
  ]);
  const client = new PulseClient({ username: 'u', password: 'p', site: 'ca' }, f);
  const status = await client.getStatus();
  assert.equal(status.mode, 'away');
  assert.equal(status.zones.length, 2);
  assert.ok(f.calls[0].url.startsWith('https://portal-ca.adtpulse.com'));
  assert.equal(f.calls.at(-1).init.headers.Cookie, 'JSESSIONID=abc');
});

test('a refused login throws PulseAuthError', async () => {
  const f = fakeFetch([{ match: 'signin.jsp', body: '<div class="p_signinError">no</div>' }]);
  const client = new PulseClient({ username: 'u', password: 'p' }, f);
  await assert.rejects(client.getStatus(), PulseAuthError);
});

test('setMode sends the arm command and refuses over an open sensor', async () => {
  const routes = [
    { match: 'signin.jsp', status: 302, location: '/myhome/summary/summary.jsp' },
    { match: 'summary.jsp', body: SUMMARY },
    { match: 'armDisarm.jsp', body: 'ok' },
  ];
  const f = fakeFetch(routes);
  const client = new PulseClient({ username: 'u', password: 'p' }, f);
  await client.setMode('home');
  const arm = f.calls.find((c) => c.url.includes('armDisarm.jsp')).url;
  assert.match(arm, /arm=stay/);
  assert.match(arm, /sat=abc-123/);

  routes[2].body = 'Some sensors are open';
  await assert.rejects(client.setMode('away'), /sensor is open/);
  await assert.rejects(client.setMode('bogus'), /Unknown alarm mode/);
});

test('every request carries a deadline', async () => {
  const f = fakeFetch([{ match: 'summary.jsp', body: SUMMARY }]);
  const client = new PulseClient({ username: 'u', password: 'p' }, f);
  await client.request('/myhome/summary/summary.jsp');
  assert.equal(f.calls.length, 1);
  assert.ok(f.calls[0].init.signal instanceof AbortSignal);
});
