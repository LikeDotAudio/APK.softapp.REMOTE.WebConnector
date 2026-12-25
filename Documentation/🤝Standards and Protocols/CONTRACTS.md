# Contracts: REMOTE.WebConnector

## Manifest (`display.json`)
id `Remote_WebConnector`, group Utilities / Remote & Web, stage `07d`, `entry` `index.html`, `tech` web, no bus `topic`.

## Pure functions (exported under node, `connector.js:50`)
| Function | Contract | Line |
|---|---|---|
| `routeFor(url)` | `ws://` and `wss://` give `'ws'`; any other address gives `'frame'` | `connector.js:13` |
| `sandboxFor(url, pageOrigin)` | No `allow-same-origin` for the page's own origin; it is added for other origins | `connector.js:24` |
| `presetsFrom(config, pluginsDoc, pageOrigin)` | Config rows `{label, url}` plus node `/plugins` tokens that match `^[\w.-]+$` | `connector.js:34` |

## Frame sandbox
`index.html` starts the frame with `allow-scripts allow-forms allow-popups allow-modals`.

## HTTP the page calls
| Request | Purpose | Line |
|---|---|---|
| `GET presets.json` (no-cache) | Quick-launch list | `connector.js:258` |
| `GET /plugins` on its own origin | Node plugin list and Network notes | `connector.js:264` |
| User request from the REST tab | Headers one per line as `Key: Value`; no body for GET or HEAD | `connector.js:118-143` |

## File format: `presets.json`
A list of rows with `label` and `url`. The test checks its shape (`test/connector.test.js`).

## Shared SDK use
| Call | Contract | Line |
|---|---|---|
| `SDK.log(level, message, {app:'websocket'})` | `sys` lines become bus log lines; errors are `warn` | `connector.js:237-238` |
| `SDK.describe(...)` | Declares inputs, outputs and problem codes `fetch_failed`, `timeout`, `http_not_found`, `http_forbidden`, `http_server_error`, `bad_json` | `connector.js:286` |

The page opens no MQTT client of its own. Log lines follow `contracts/src/report.ts` (`LogLine`).

## Test
`node --test test/*.test.js` runs 4 tests: routing, sandbox choice, preset assembly and the file shape.

## Browser-side details
| Contract | Value | Kept at |
|---|---|---|
| Address bar routing | `ws:`/`wss:` connects the socket tab; any other text loads the frame; empty text does nothing | `connector.js:83-99` |
| Connect button | Uses only the typed `ws(s)://` address; there is no default server | `connector.js:172-185` |
| WebSocket frames | Text sent as typed; no envelope, no subprotocol | `connector.js:195,223` |
| External tab | `window.open(url, '_blank', 'noopener')` | `connector.js:109` |
| Viewport sizes | Fluid, 1280x800, 768x960, 375x740 | `index.html:259-262,431-434` |
| `/plugins` document | Only `tokens` (array of strings) is read; each gives `/plugins/{token}` | `connector.js:40-45` |
| Fetch of `presets.json` | `SDK.fetchJson` with `timeoutMs` 8000; a failure shows Retry | `connector.js:252-255` |
| Node gateway question | Asked only when the page protocol is `http:` or `https:` | `connector.js:262` |
| Shell palette | `/FrontEnd/shared/apk-palette.css`; the page has fallback colours | `index.html:8` |
| Scripts | `vendor/apk-contracts/apk-contracts.global.js`, `vendor/apk-softapp/apk-softapp.js`, `connector.js` | `index.html:544-546` |

## Audit coverage
Read in full: `connector.js`, `display.json`, `presets.json`, `index.html`, `test/connector.test.js`, `README.md`.
Not read: `vendor/` (copies of shared libraries), `Documentation/` other than this file.
