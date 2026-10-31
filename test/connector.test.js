// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
// Run: node --test test/
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { routeFor, sandboxFor, presetsFrom } = require('../connector.js');

test('ws:// and wss:// go to the socket tab, everything else to the frame', () => {
  assert.equal(routeFor('ws://10.0.0.5:9001/mqtt'), 'ws');
  assert.equal(routeFor('  WSS://echo.example/ '), 'ws');
  assert.equal(routeFor('https://apk.audio/'), 'frame');
  assert.equal(routeFor('http://127.0.0.1:8080/plugins'), 'frame');
  assert.equal(routeFor('wsx://nope'), 'frame');
  assert.equal(routeFor(''), null);
  assert.equal(routeFor('   '), null);
});

test('a same-origin page is framed without allow-same-origin', () => {
  const page = 'http://127.0.0.1:8080';
  assert.ok(!sandboxFor('http://127.0.0.1:8080/APK:Softapps/x/index.html', page).includes('allow-same-origin'));
  assert.ok(!sandboxFor('/plugins', page).includes('allow-same-origin'));
  const other = sandboxFor('https://cad.like.audio/', page);
  assert.ok(other.includes('allow-same-origin') && other.includes('allow-scripts'));
  assert.ok(sandboxFor('not a url %%', 'null').includes('allow-same-origin'));
});

test('presets: config rows, then the node gateway and its plugins', () => {
  const config = { presets: [{ label: 'A', url: 'https://a/' }, { label: 'bad' }, null, { label: 'B', url: 'wss://b' }] };
  const rows = presetsFrom(config, { tokens: ['aes67', 'snmp', '../evil'] }, 'http://node:8080');
  assert.deepEqual(rows.map(r => r.url), [
    'https://a/', 'wss://b',
    'http://node:8080/plugins', 'http://node:8080/plugins/aes67', 'http://node:8080/plugins/snmp',
  ]);
  assert.deepEqual(presetsFrom(null, null, 'http://x').length, 0);
  assert.deepEqual(presetsFrom(config, { error: 'down' }, 'http://x').map(r => r.from), ['config', 'config']);
});

test('presets.json parses and holds no dead OS-API preset', () => {
  const cfg = require('../presets.json');
  const rows = presetsFrom(cfg, null, 'http://x');
  assert.ok(rows.length >= 1);
  assert.ok(!rows.some(r => r.url.includes('127.0.0.1:5000')));
});
