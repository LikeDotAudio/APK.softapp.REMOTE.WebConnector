# REMOTE.WebConnector delivery

REMOTE.WebConnector is static files. It is served as it sits in the tree.

- **Repository:** https://github.com/LikeDotAudio/APK.softapp.REMOTE.WebConnector (private), a
  submodule of the APK.audio monorepo at
  `PODS/POD.THIN/Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector`.
- **Build:** none. There is no bundler, package file or compile step.
- **Test:** `node --test test/*.test.js` (4 tests: routing, sandbox choice, presets). No CI by the
  root's rule; run it before a push.
- **Images:** `PODS/POD.THIN/WEB.Frontend-Assets/Docker/Dockerfile:29` copies the whole
  `PODS/POD.THIN/Softapps` tree to `/srv/www/Softapps` and links it as `/srv/www/APK:Softapps`
  (`Dockerfile:33`). That image (web-static) is the only one that carries Softapps. Since
  PLAN-3421.01 the Storage-Portal image built by
  `PODS/POD.database/DATABASE.server.SQL/Docker/Dockerfile` keeps an empty `Softapps/`
  placeholder, and its `SRC/nginx.conf:90` proxies `/APK:Softapps/` and `/Softapps/` to
  web-static.
- **Where it lands:**
  `/APK:Softapps/MANAGEMENT_AND_UTILITIES/REMOTE.WebConnector/index.html` on web-static, and the
  same path on the Storage-Portal at :8080 through the proxy. No container, port or volume of its
  own; `presets.json` beside the page is its only config.
- **After an edit:** run `up-stack.sh WEB.Frontend-Assets`
  (`PODS/POD.manager/MANAGER.Docktor/K8/up-stack.sh`). Rebuilding `DATABASE.server.SQL` is not
  needed for Softapps, since that image proxies them. Then commit in this repository and bump the
  submodule pointer in APK.audio.

## Delivered from the 2026-10-30 audit

Remote Web Connector is a softapp tile in the OS launcher (`Utilities` › `Remote & Web`), served
from the `WEB.Frontend-Assets` image.

- **Fake heartbeat and unused topic removed** — the "Broker Topic Bridge / ● Active Heartbeat" card is gone; in its place a "Node plugin gateway" card reports what `GET /plugins` really answered. `display.json` drops `topic`. The tab is "Network notes", and the capability card no longer claims WebAudio or HTTP/2. Verified in headless Chrome against a local static server: the card reads "No node gateway here (HTTP 404)".
- **Presets from config and discovery, dead preset dropped** — the six hard-coded `<option>`s are now `presets.json` (five; the dead `127.0.0.1:5000/api/status` is gone) plus `/plugins` and `/plugins/<token>` from the node when the page's origin serves them (`presetsFrom`). Verified: `test/connector.test.js`, and the browser run listed the five config presets.
- **Blank start, true sandbox notice, no `allow-same-origin` for same-origin pages** — iframe and address bar start empty (`about:blank`); `sandboxFor` drops `allow-same-origin` when the URL is this page's origin; the notice prints the live attribute. Verified: the browser run made no request outside the page's origin at open; a same-origin load carried no `allow-same-origin`.
- **The shell's theme tokens** — `index.html` links `/FrontEnd/shared/apk-palette.css` (W09) and maps its surfaces, text, border and accent onto the page's names, with fallbacks; status colours stay local.
- **Router test** — the script moved to `connector.js` with its decisions exported under node; `node --test test/*.test.js` checks that `ws://`/`wss://` go to the socket tab and HTTP to the frame (4 pass).
- **WS-03 / CC-02 liveness drawn from nothing** (from the SDK/contracts audit) — closed by the heartbeat item above: the static green badge and the never-published `topic` are gone; the only status on the tab is what `GET /plugins` actually answered.

## Delivered 2026-11-11 – 2026-11-12

From this repository's own commits (the commit message is the record):

- vendor: apk-contracts web bundle refreshed from contracts/generated/web (report.ts: LogLine + ProblemRecord, System/Problems family) (`dedcc6f`)
- vendor/apk-softapp: re-vendored — every problem card is reported through the SDK (ROAD-3695 step 2) (`a0b058b`)
- vendor: apk-contracts web bundle refreshed from contracts/generated/web (five report codes, ROAD-3695; unit-gate, ROAD-3684) (`045e7ba`)
- a notice or log pane line is also an SDK LogLine through APKSoftapp.log (ROAD-3695 steps 7–8) (`9663067`)
- re-vendor apk-contracts web bundle: contracts 2.4.0 retires APK.audio/Tests/{suite} (ROAD-3729) (`f69c97c`)
- wiki: lanes, README and smoke result refreshed (wiki.py + smoke.py) (`c2819d0`)
- docs(smoke): pass — results in the wiki (`8f70e03`)
- vendor: apk-contracts re-vendored (contracts gained the youtube_audio problem codes, root f013ba68a) (`08ce8fa`)
- vendor/apk-contracts: refresh to contracts/generated/web after ROAD-3759 (contracts split; CHAT_TOPIC origin note) (`ce463c6`)
- vendor: apk-softapp / apk-table re-joined from their parts (one GENERATED banner line; ROAD-3762) (`770e5d5`)

## Releases
- **Released `2.0.0`, tag `v2.0.0`** (2026-11-01, ROAD-3452, the owner's V2) — no SDK pin; every manifest says 2.0.0; GitHub release `v2.0.0`.
