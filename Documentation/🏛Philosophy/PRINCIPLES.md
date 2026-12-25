# REMOTE.WebConnector principles

REMOTE.WebConnector is a browser-side workbench for looking at other web things from inside
APK.audio: it frames a URL in a sandboxed iframe at a chosen viewport size, sends a single HTTP
request and shows the response, and opens a WebSocket to send and log messages. Everything it
does is done by the browser it runs in, with the browser's own limits (CORS, `X-Frame-Options`).
It exists so an operator can poke a device's web page, an API or a socket without leaving the
shell.

## The rules it keeps

1. **One folder, nothing to build.** `index.html` (markup and style), `connector.js` (script) and
   `presets.json` (the Quick Launch list). `display.json` `"entry": "index.html"` and
   `"tech": "web"` are the two keys the project-app walker needs
   (`PODS/POD.THIN/WEB.OsApi/SRC/osapi/apps.py:72`).
2. **It runs in the browser and nowhere else.** No server, port or volume. Requests are the
   browser's `fetch` (`connector.js:143`) and `WebSocket` (`connector.js:195`).
3. **One address bar drives every tab.** `routeFor` (`connector.js:13`) sends a `ws://` or
   `wss://` address to the WebSocket tab and anything else to the iframe; switching to the REST
   tab copies the address into its URL field (`setTab`, `connector.js:62`).
4. **The framed page is sandboxed, and the notice says exactly how.** `sandboxFor`
   (`connector.js:24`) drops `allow-same-origin` for a page from this page's own origin, so it
   cannot lift its sandbox; the notice prints the iframe's real `sandbox` attribute.
5. **Remote text is shown as text.** Response bodies and socket messages are written with
   `textContent` (`connector.js:153`), never as HTML.
6. **Failures are said out loud.** A failed fetch shows the error and the CORS explanation
   (`connector.js:161`); socket errors and closes are logged; the Network notes tab says whether
   the node's `GET /plugins` answered.
7. **Nothing is fetched until asked.** The page opens on `about:blank`; at open it reads only its
   own `presets.json` and its own origin's `/plugins`.
8. **No claim without code.** It has no bus client, so it shows no topic and no heartbeat, and
   `display.json` declares no `topic`.
9. **Presets are config and discovery, not code.** `presets.json` holds the hand-picked sites;
   the node's plugin endpoints are added from `GET /plugins` (`presetsFrom`, `connector.js:34`).
10. **The shell's theme.** Surfaces, text, border and accent come from
    `/FrontEnd/shared/apk-palette.css`, with fallbacks where that file is not served.

## Where it breaks them

- **The REST button is dead.** `sendApiRequest` (`connector.js:118`) is block-scoped and `async`, so the
  `onclick` in `index.html` cannot find it. Rule 6 does not help, because no request is made.

- **Inert manifest keys.** `app`, `kind`, `class` and `autostart` are ignored for a folder under
  Softapps (`osapi/apps.py:72`).
- **Status colours are local.** Cyan, green, red and purple have no tier in the shared palette.
