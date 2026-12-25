# REMOTE.WebConnector architecture

## Using it

The OS launcher finds the app through `display.json`. WEB.OsApi's `project_apps()` walks the
repository, reads `entry` and `tech` from each folder's `display.json`
(`PODS/POD.THIN/WEB.OsApi/SRC/osapi/apps.py:361`), and files this folder as a `web` project app named
"Remote Web Connector" at stage `07d`. The node's URL is
`/repo/PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html`
(`osapi/apps.py:191`); the Launch Pad mounts it in an iframe
(`PODS/POD.THIN/OS/Apps/Project/mount-project-app/mount-project-app.js:18`). The `app` key,
`APK:Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html`, is the served path of the
same file. There is no `route` key.

To open it on its own, browse to
`/APK:Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html` on web-static or on the
Storage-Portal at :8080. Opened straight from a checkout (`file://`) it works but has no presets:
the browser will not `fetch` `presets.json` there.

## Parts

| Part | File | What it holds |
| :-- | :-- | :-- |
| Manifest | `display.json` | Launcher name, icon, group "Utilities", stage `07d`, `entry`, `tech`, and inert `app`. No `topic`: the page has no bus client. |
| Page | `index.html` | Header with four tabs, address bar, four panes, status footer; the CSS. Links `/FrontEnd/shared/apk-palette.css` for surfaces, text, border and accent. |
| Script | `connector.js` | Pure decisions at the top (`routeFor`, `sandboxFor`, `presetsFrom`, exported under node), then the page wiring. |
| Presets | `presets.json` | The hand-picked Quick Launch sites. The node's `/plugins` and `/plugins/<token>` are added at open when the page's origin answers. |
| Viewport | `index.html` `#webFrame` | The sandboxed iframe, opened on `about:blank`; sizes set by CSS classes. |
| REST tester | `connector.js` `sendApiRequest` | Method, headers, body, timing, pretty-printed JSON. |
| WebSocket | `connector.js` `toggleWs`, `connectWs`, `sendWsMsg` | The socket and its message log. |
| Network notes | `index.html` `#pane-network` | What `GET /plugins` answered at open, plus two fixed notes (framing limits, what the browser offers). |
| Tests | `test/connector.test.js` | `node --test test/*.test.js`: routing, sandbox choice, preset assembly, `presets.json` shape. |

## Data flow

1. **Load.** The iframe is `about:blank`. The page fetches `presets.json` and, over HTTP(S),
   `GET /plugins` on its own origin; nothing else, and nothing outside that origin.
2. **Address bar.** A preset or a typed URL goes to `loadUrl`. `routeFor` sends a `ws://`/`wss://`
   address to the WebSocket tab; any other address becomes the iframe's `src`, after
   `sandboxFor` sets the sandbox (no `allow-same-origin` for this page's own origin). The notice
   above the frame prints the sandbox in force. "External Tab" opens the address with
   `window.open(…, 'noopener')`.
3. **REST.** (In this version the button does not reach the function; see [CONTRACTS](../%F0%9F%A4%9DStandards%20and%20Protocols/CONTRACTS.md) and [CHARACTER](../%F0%9F%8F%9BPhilosophy/CHARACTER.md).) "Send HTTP Request" is written to parse the header box (one `Key: Value` per line), adds the body
   for methods other than GET and HEAD, and calls `fetch` on the URL. It shows the status, the
   elapsed time, the `Date` header and the body, re-indented when it parses as JSON. A CORS
   refusal shows as a fetch error.
4. **WebSocket.** Connect opens a `WebSocket` to the address bar's `ws://` or `wss://` URL, and
   refuses with a log line when the bar holds none; the public echo is only a preset. Incoming and outgoing frames are logged
   with a local time stamp.
5. **Publish.** Nothing. No bus topic is written, and nothing is stored in localStorage.
