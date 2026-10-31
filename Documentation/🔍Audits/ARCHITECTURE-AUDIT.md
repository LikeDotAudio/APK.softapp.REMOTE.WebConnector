# 🔍 Architecture audit — REMOTE.WebConnector (2026-10-30)

Audited against the APK.audio multi-repo architecture standard: coupling, boundaries, duplication, contracts.
← [Audits](INDEX.md) · Improvements: [🛣Roadmap/IMPROVEMENTS.md](../%F0%9F%9B%A3Roadmap/IMPROVEMENTS.md)

## Bounded context
A browser-only workbench for poking other web things from inside the shell: sandboxed iframe viewport, one-shot REST tester, WebSocket logger. At audit time one file, `index.html` (739 lines, inline CSS/JS), plus `display.json`; since the remediation `index.html` + `connector.js` + `presets.json` + `test/`.

## Context map
| Talks to | How (topic / endpoint / file / import) | Relationship |
|---|---|---|
| WEB.OsApi project-app walker | `display.json` (`entry`, `tech`, `app`, `group: Utilities`) | Customer–Supplier (OsApi supplies) |
| NODE.BareMetal plugin gateway | same-origin `GET /plugins` at open, for presets | Customer–Supplier (read-only) |
| WEB.Frontend-Assets palette | `/FrontEnd/shared/apk-palette.css` | Conformist (shared tokens) |
| Arbitrary HTTP / WS endpoints | browser `fetch`, `new WebSocket`, iframe — only when the operator asks | none — a generic client |
| Hand-picked sites | `presets.json` | config |

## Scorecard
| Category | Score (0–3) | Finding |
|---|---|---|
| Coupling & Cohesion | 3 | Self-contained; presets are config plus discovery. |
| Boundary Integrity | 3 | Starts blank; a same-origin page is framed without `allow-same-origin`; the notice prints the real sandbox. |
| Duplication Control | 3 | Surfaces, text, border and accent from the shared palette; status colours local. |
| Testing & Contracts | 3 | `node --test test/*.test.js` covers routing, sandbox and presets; no claimed bus contract. |
| Change management | 3 | No fake heartbeat, no unused topic, no dead preset, no fixed version string. |
Score key: 3 meets the standard · 2 minor gaps · 1 significant gaps · 0 absent / violated.

## Findings
1. **Good.** No build, no port; failures are reported with the CORS explanation (`connector.js`); the old silent public-echo default was removed (commit `34d773a`).

Every other finding of this audit was delivered — see [🌍Publishing/DELIVERY.md](../%F0%9F%8C%8DPublishing/DELIVERY.md#delivered-from-the-2026-10-30-audit).
