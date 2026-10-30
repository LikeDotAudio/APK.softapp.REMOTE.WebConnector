# REMOTE.WebConnector principles

REMOTE.WebConnector is a browser-side workbench for looking at other web things from inside
APK.audio: it frames a URL in a sandboxed iframe at a chosen viewport size, sends a single HTTP
request and shows the response, and opens a WebSocket to send and log messages. Everything it
does is done by the browser it runs in, with the browser's own limits (CORS, `X-Frame-Options`).
It exists so an operator can poke a device's web page, an API or a socket without leaving the
shell.

## The rules it keeps

1. **One folder, one page, nothing to build.** The whole app is `index.html`, markup, style and
   script inline. `display.json:10` (`"entry": "index.html"`) and `display.json:11`
   (`"tech": "web"`) are the two keys the project-app walker needs
   (`PODS/POD.THIN/WEB.OsApi/SRC/server.py:2757`).
2. **It runs in the browser and nowhere else.** No server, port, volume or config file. Requests
   are the browser's `fetch` (`index.html:639`) and `WebSocket` (`index.html:683`).
3. **One address bar drives every tab.** `loadUrl` (`index.html:574`) sends a `ws://` or `wss://`
   address to the WebSocket tab (`index.html:578`) and anything else to the iframe; switching to
   the REST tab copies the address into its URL field (`setTab`, `index.html:551`).
4. **The framed page is sandboxed.** The iframe carries a `sandbox` attribute
   (`index.html:442`).
5. **Remote text is shown as text.** Response bodies and socket messages are written with
   `textContent` (`index.html:652`, `index.html:723`), never as HTML.
6. **Failures are said out loud.** A failed fetch shows the error and the CORS explanation
   (`index.html:660`); socket errors and closes are logged (`connectWs`, `index.html:673`).

## Where it breaks them

- **The MQTT claim is not backed by code.** The README said it publishes gateway status onto
  `APK.audio/Gui/Softapps/RemoteWeb/Status`, and the Network Health tab shows that topic with a
  green "Active Heartbeat" (`index.html:525`). The page has no MQTT client and publishes nothing.
  The heartbeat is static text. The `topic` key (`display.json:14`) is not read either.
- **A hard-coded preset list.** The Quick Launch presets (`index.html:408`) are fixed URLs, not
  read from discovery or config.
- **A dead preset.** "Local APK OS API (/api/status)" points at `http://127.0.0.1:5000/api/status`.
  WEB.OsApi listens on 8080 by default (`PODS/POD.THIN/WEB.OsApi/SRC/server.py:253`) and has no
  `/api/status` route.
- **A public third-party echo by default.** With no `ws` address in the bar, the Connect button
  connects to `wss://echo.websocket.events` (`index.html:669`), so typed messages leave the bench
  for an outside service.
- **It loads an outside site on open.** The iframe's initial source and the address bar's default
  are `https://cad.like.audio/` (`index.html:442`), fetched every time the page opens.
- **The sandbox notice understates the sandbox.** `index.html:439` says
  `allow-scripts allow-forms allow-same-origin`; the iframe also grants `allow-popups` and
  `allow-modals` (`index.html:442`). With `allow-scripts` and `allow-same-origin` together, a
  same-origin page loaded in the frame can remove its own sandbox, so the sandbox only holds for
  other origins.
- **README features with no code.** The old README listed zoom controls, security header
  detection, "Network Switch Managers" shortcuts, and viewport sizes of 1920x1080, 768x1024 and
  375x812. The page has no zoom and no header detection, no switch preset, and its sizes are
  1280x800, 768x960 and 375x740 (`index.html:257`). The README has been cut back to what the code
  does.
- **The Network Health tab is static.** It measures nothing; its three panels are fixed text.
- **Inert manifest keys.** `app` (`display.json:12`), `kind`, `class`, `topic` and `autostart` are
  ignored for a folder under Softapps (`server.py:2757`).
