// Part of the APK.audio project — http://APK.audio — made by Anthony Kuzub
// MIT Licence. Free, for everyone, for ever. Full text in LICENSE at the root.
//
// Remote Web Connector — the page's script. The pure decisions (where an
// address goes, which sandbox a frame gets, which presets exist) sit at the top
// and are exported under node for test/connector.test.js; the DOM wiring below
// runs only in a browser.

/* ------------------------------------------------------------ PURE DECISIONS */

// One address bar drives every tab: ws:// / wss:// go to the socket tab,
// http(s) and anything else a browser can frame go to the iframe.
function routeFor(url) {
  const u = String(url || '').trim();
  if (!u) return null;
  return /^wss?:\/\//i.test(u) ? 'ws' : 'frame';
}

// allow-scripts + allow-same-origin together let a SAME-origin page lift its
// own sandbox, so a page from this page's origin is framed without
// allow-same-origin. Another origin keeps it (its cookies/storage work, and it
// still cannot reach this page).
const SANDBOX_BASE = ['allow-scripts', 'allow-forms', 'allow-popups', 'allow-modals'];
function sandboxFor(url, pageOrigin) {
  let origin = null;
  try { origin = new URL(url, pageOrigin).origin; } catch (_) {}
  const same = origin !== null && origin === pageOrigin;
  return (same ? SANDBOX_BASE : SANDBOX_BASE.concat('allow-same-origin')).join(' ');
}

// presets.json rows plus, when this page is served by a node, its plugin
// gateway: GET /plugins itself and one row per plugin document. A malformed
// row is dropped, never guessed at.
function presetsFrom(config, pluginsDoc, pageOrigin) {
  const rows = [];
  const listed = (config && Array.isArray(config.presets)) ? config.presets : [];
  listed.forEach(p => {
    if (p && typeof p.label === 'string' && typeof p.url === 'string' && p.url) rows.push({ label: p.label, url: p.url, from: 'config' });
  });
  const tokens = pluginsDoc && Array.isArray(pluginsDoc.tokens) ? pluginsDoc.tokens : null;
  if (tokens && pageOrigin) {
    rows.push({ label: `Node plugin gateway (/plugins, ${tokens.length})`, url: pageOrigin + '/plugins', from: 'node' });
    tokens.filter(t => typeof t === 'string' && /^[\w.-]+$/.test(t)).forEach(t => {
      rows.push({ label: `Plugin API — ${t}`, url: `${pageOrigin}/plugins/${t}`, from: 'node' });
    });
  }
  return rows;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { routeFor, sandboxFor, presetsFrom, SANDBOX_BASE };
}

/* -------------------------------------------------------------- PAGE WIRING */

if (typeof document !== 'undefined') {
  var activeTab = 'viewport';
  var ws = null;
  var $ = id => document.getElementById(id);
  var SDK = window.APKSoftapp || null;

  function setTab(tabId) {
    activeTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
    const btnMap = { 'viewport': 0, 'rest': 1, 'ws': 2, 'network': 3 };
    const buttons = document.querySelectorAll('.tab-btn');
    if (buttons[btnMap[tabId]]) buttons[btnMap[tabId]].classList.add('active');
    $('pane-' + tabId).classList.add('active');
    if (tabId === 'rest') $('apiUrl').value = $('urlInput').value;
  }

  function showSandbox() {
    $('frameNotice').textContent = 'Sandbox: ' + $('webFrame').getAttribute('sandbox');
  }

  function applyPreset(url) {
    if (!url) return;
    $('urlInput').value = url;
    loadUrl();
  }

  function loadUrl() {
    const url = $('urlInput').value.trim();
    const route = routeFor(url);
    if (!route) return;
    if (route === 'ws') {
      setTab('ws');
      connectWs(url);
      return;
    }
    const frame = $('webFrame');
    // The sandbox applies on the next navigation, so set it before src.
    frame.setAttribute('sandbox', sandboxFor(url, location.origin));
    showSandbox();
    frame.src = url;
    $('ftStatus').textContent = 'Loaded: ' + url;
    if (activeTab !== 'viewport' && activeTab !== 'rest') setTab('viewport');
  }

  function reloadFrame() {
    const frame = $('webFrame');
    frame.src = frame.src;
    $('ftStatus').textContent = 'Reloaded: ' + frame.src;
  }

  function openExternal() {
    const url = $('urlInput').value.trim();
    if (url) window.open(url, '_blank', 'noopener');
  }

  function setVpSize(mode, btn) {
    document.querySelectorAll('.vp-size-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    $('webFrame').className = 'mode-' + mode;
  }

  async function sendApiRequest() {
    const method = $('apiMethod').value;
    const url = $('apiUrl').value.trim();
    const rawHeaders = $('apiHeaders').value.trim();
    const body = $('apiBody').value.trim();
    const statusBadge = $('apiStatusBadge');
    const responseView = $('apiResponse');

    if (!url) return;
    statusBadge.textContent = 'Sending ' + method + '...';
    statusBadge.style.color = 'var(--orange)';
    responseView.textContent = 'Connecting to ' + url + '...';

    const headers = {};
    if (rawHeaders) {
      rawHeaders.split('\n').forEach(line => {
        const idx = line.indexOf(':');
        if (idx > -1) headers[line.substring(0, idx).trim()] = line.substring(idx + 1).trim();
      });
    }

    const t0 = performance.now();
    try {
      const options = { method, headers };
      if (method !== 'GET' && method !== 'HEAD' && body) options.body = body;
      const res = await fetch(url, options);
      const elapsed = (performance.now() - t0).toFixed(1);
      const text = await res.text();

      statusBadge.textContent = `${res.status} ${res.statusText} (${elapsed} ms)`;
      statusBadge.style.color = res.ok ? 'var(--green)' : 'var(--red)';

      let displayBody = text;
      try { displayBody = JSON.stringify(JSON.parse(text), null, 2); } catch (_) {}

      responseView.textContent = `HTTP/1.1 ${res.status} ${res.statusText}\n` +
        `Time: ${elapsed} ms\n` +
        `Date: ${res.headers.get('date') || new Date().toISOString()}\n\n` +
        displayBody;
    } catch (err) {
      const elapsed = (performance.now() - t0).toFixed(1);
      statusBadge.textContent = 'Failed (' + elapsed + ' ms)';
      statusBadge.style.color = 'var(--red)';
      const corsFix = ['If the address is another website, the browser\'s CORS rule may have blocked this page from reading it: open it in the Web Viewport tab or with ↗ External Tab instead.',
        'Check the method, address and headers; a header line must be "Name: value".'];
      if (SDK) {
        SDK.showProblem(err, { into: responseView, subject: method + ' ' + url,
          detail: err.message + ' (after ' + elapsed + ' ms)', fix: corsFix, onRetry: sendApiRequest });
      } else {
        responseView.textContent = `Fetch Error: ${err.message}\nNote: If requesting external websites, browser CORS restrictions may block client-side fetch. Use the Web Viewport tab or a local proxy.`;
      }
    }
  }

  function toggleWs() {
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) {
      ws.close();
    } else {
      const url = $('urlInput').value.trim();
      /* Only the address somebody typed or picked. No fallback: a silent
         public echo would carry every typed frame off the bench. */
      if (routeFor(url) !== 'ws') {
        addWsLog('[ERR] Put a ws:// or wss:// address in the bar first (the public echo is a preset you can pick).', 'sys');
        return;
      }
      connectWs(url);
    }
  }

  function connectWs(url) {
    if (ws) { try { ws.close(); } catch (_) {} }
    addWsLog(`[SYS] Connecting to ${url}...`, 'sys');
    $('wsStatusText').textContent = 'Connecting...';
    $('wsStatusText').style.color = 'var(--orange)';
    $('wsConnectBtn').textContent = 'Disconnect';

    try {
      ws = new WebSocket(url);
      ws.onopen = () => {
        addWsLog(`[SYS] Connected to ${url}`, 'sys');
        $('wsStatusText').textContent = 'Connected';
        $('wsStatusText').style.color = 'var(--green)';
      };
      ws.onmessage = (e) => addWsLog(`◀ ${e.data}`, 'in');
      ws.onerror = () => addWsLog('[ERR] WebSocket error: nothing accepted ' + url + '. Check the server is running and the port is right; a wss:// address needs a certificate this browser trusts, and an https page may only open wss://.', 'sys');
      ws.onclose = () => {
        addWsLog('[SYS] Connection closed', 'sys');
        $('wsStatusText').textContent = 'Disconnected';
        $('wsStatusText').style.color = 'var(--ink-muted)';
        $('wsConnectBtn').textContent = 'Connect WS';
      };
    } catch (err) {
      addWsLog(`[ERR] Failed to initialize WS: ${err.message} — the address must look like ws://host:port/path or wss://host/path.`, 'sys');
      $('wsStatusText').textContent = 'Disconnected';
      $('wsConnectBtn').textContent = 'Connect WS';
    }
  }

  function sendWsMsg() {
    const input = $('wsMsgInput');
    const val = input.value.trim();
    if (!val || !ws || ws.readyState !== WebSocket.OPEN) {
      addWsLog('[ERR] Cannot send: WebSocket is not open', 'sys');
      return;
    }
    ws.send(val);
    addWsLog(`▶ ${val}`, 'out');
    input.value = '';
  }

  function addWsLog(msg, type) {
    const log = $('wsLog');
    const row = document.createElement('div');
    row.className = 'ws-msg ' + (type || '');
    row.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    // The pane's twin on the bus, for UTILITY.Log (ROAD-3695): the connection's
    // own lines (sys), not the traffic — a socket's payloads stay on this page.
    if (type === 'sys' && SDK && typeof SDK.log === 'function') {
      SDK.log(/^\[ERR\]|error|failed|closed/i.test(msg) ? 'warn' : 'info', msg, { app: 'websocket' });
    }
  }

  function clearWsLog() {
    $('wsLog').innerHTML = '';
  }

  // Presets: presets.json beside this page, plus the node's plugins when the
  // page's own origin answers GET /plugins. Each source failing is said, not hidden.
  async function loadPresets() {
    let config = null, plugins = null;
    const gateway = $('pluginGateway');
    if (SDK) {
      const r = await SDK.fetchJson('presets.json', { cache: 'no-cache', timeoutMs: 8000, subject: 'Quick Launch presets (presets.json)' });
      if (r.ok) config = r.data;
      else SDK.showProblem(r.problem, { onRetry: loadPresets,
        fix: ['presets.json sits beside index.html; fix or restore it, then Retry. Typing an address in the bar still works.'] });
    } else {
      try {
        const r = await fetch('presets.json', { cache: 'no-cache' });
        if (r.ok) config = await r.json();
      } catch (_) {}
    }
    if (/^https?:$/.test(location.protocol)) {
      try {
        const r = await fetch('/plugins', { headers: { Accept: 'application/json' } });
        if (r.ok) plugins = await r.json();
        gateway.textContent = plugins && Array.isArray(plugins.tokens)
          ? `${plugins.tokens.length} plugin(s) answered; listed under Quick Launch.`
          : `No node gateway here (HTTP ${r.status}).`;
      } catch (err) {
        gateway.textContent = 'No node gateway reachable from this page: ' + err.message;
      }
    } else {
      gateway.textContent = 'Not asked: the page is not served over HTTP.';
    }
    const select = $('presetSelect');
    while (select.options.length > 1) select.remove(1);   // a Retry lists them once
    presetsFrom(config, plugins, location.origin).forEach(p => {
      const o = document.createElement('option');
      o.value = p.url;
      o.textContent = p.label;
      select.appendChild(o);
    });
  }

  if (SDK) {
    SDK.describe({
      name: 'Remote Web Connector',
      does: 'Opens a web page, an HTTP endpoint or a WebSocket from one address bar, to look at a service without leaving APK:OS.',
      inputs: [
        { name: 'Quick Launch presets', from: 'presets.json beside this page', kind: 'file' },
        { name: 'node plugin list', from: 'GET /plugins on this page\'s origin', kind: 'http' },
        { name: 'address bar', from: 'you: http(s):// to frame, ws(s):// to the socket tab' },
        { name: 'REST response', from: 'the address in the REST tab', kind: 'http' },
        { name: 'WebSocket frames', from: 'the ws(s):// address you connect', kind: 'websocket' }
      ],
      outputs: [
        { name: 'the framed page', to: 'Web Viewport (sandboxed iframe)' },
        { name: 'HTTP request (method, headers, body)', to: 'the address in the REST tab', kind: 'http' },
        { name: 'WebSocket packets you send', to: 'the connected socket', kind: 'websocket' },
        { name: 'External Tab', to: 'a new browser tab' }
      ],
      controls: [
        { name: 'Load / Enter', how: 'frames http(s) addresses; ws(s) addresses open the socket tab and connect' },
        { name: 'Reload', how: 'reloads the framed page' },
        { name: 'External Tab', how: 'opens the address in its own tab (for sites that refuse framing)' },
        { name: 'Viewport size buttons', how: 'Fluid / Desktop / Tablet / Mobile frame sizes' },
        { name: 'Send HTTP Request', how: 'sends the REST tab\'s method, headers and body and shows status, time and body' },
        { name: 'Connect WS / Send Packet / Clear Log', how: 'opens or closes the socket, sends the typed frame, clears the log' }
      ],
      problems: ['fetch_failed', 'timeout', 'http_not_found', 'http_forbidden', 'http_server_error', 'bad_json']
    });
  }
  showSandbox();
  loadPresets();
}
