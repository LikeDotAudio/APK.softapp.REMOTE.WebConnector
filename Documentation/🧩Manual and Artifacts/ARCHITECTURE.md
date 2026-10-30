# REMOTE.WebConnector architecture

## Using it

The OS launcher finds the app through `display.json`. WEB.OsApi's `project_apps()` walks the
repository, reads `entry` and `tech` from each folder's `display.json`
(`PODS/POD.THIN/WEB.OsApi/SRC/server.py:3870`), and files this folder as a `web` project app named
"Remote Web Connector" at stage `07d`. The node's URL is
`/repo/PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html`
(`server.py:3838`); the Launch Pad mounts it in an iframe
(`PODS/POD.THIN/OS/Apps/Project/mount-project-app/mount-project-app.js:18`). The `app` key,
`APK:Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html`, is the served path of the
same file. There is no `route` key.

To open it on its own, browse to
`/APK:Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html` on web-static or on the
Storage-Portal at :8080, or open `index.html` straight from a checkout. It needs nothing beside it.

## Parts

| Part | File | What it holds |
| :-- | :-- | :-- |
| Manifest | `display.json` | Launcher name, icon, group "Utilities", stage `07d`, `entry`, `tech`, and inert `app`/`topic`. |
| Page | `index.html` | Header with four tabs, address bar, four panes, status footer; all CSS and JS inline. |
| Presets | `index.html:408` | Six fixed Quick Launch URLs. |
| Viewport | `index.html:442` | The sandboxed iframe; sizes set by CSS classes at `index.html:256`. |
| REST tester | `index.html:610` | `sendApiRequest`: method, headers, body, timing, pretty-printed JSON. |
| WebSocket | `index.html:664` | `toggleWs`, `connectWs`, `sendWsMsg`, and the message log. |
| Network Health | `index.html:516` | Static description panels. |

## Data flow

1. **Load.** The iframe opens `https://cad.like.audio/`. No other request is made at start.
2. **Address bar.** A preset or a typed URL goes to `loadUrl`. A `ws://`/`wss://` address
   switches to the WebSocket tab and connects; any other address becomes the iframe's `src`.
   "External Tab" opens the address with `window.open`.
3. **REST.** "Send HTTP Request" parses the header box (one `Key: Value` per line), adds the body
   for methods other than GET and HEAD, and calls `fetch` on the URL. It shows the status, the
   elapsed time, the `Date` header and the body, re-indented when it parses as JSON. A CORS
   refusal shows as a fetch error.
4. **WebSocket.** Connect opens a `WebSocket` to the address bar's `ws://` or `wss://` URL, and
   refuses with a log line when the bar holds none; the public echo is only a preset. Incoming and outgoing frames are logged
   with a local time stamp.
5. **Publish.** Nothing. No bus topic is written, no APK.audio endpoint is called, and nothing is
   stored in localStorage.
