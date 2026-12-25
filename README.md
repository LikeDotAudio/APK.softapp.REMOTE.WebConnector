# REMOTE.WebConnector — Remote Website & API Gateway

A single-page softapp for `APK.audio` for looking at other web things from inside the shell: a
sandboxed iframe viewport with fluid, 1280×800, 768×960 and 375×740 sizes; a REST tester for
GET, POST, PUT, DELETE, PATCH and HEAD with headers, body, timing and pretty-printed JSON; and a
WebSocket channel that sends and logs messages. Everything runs in the browser, under the
browser's CORS and framing rules. It publishes nothing on the bus. Quick Launch reads
`presets.json` and, on a node, the plugin gateway (`GET /plugins`). Tests: `node --test test/*.test.js`.

- [Principles](Documentation/🏛Philosophy/PRINCIPLES.md) — what it keeps, and where it falls short of what it claims.
- [Architecture](Documentation/🧩Manual and Artifacts/ARCHITECTURE.md) — how it is launched, its parts, and its data flow.
- [Delivery](Documentation/🌍Publishing/DELIVERY.md) — which image carries it and where it lands.

Remote: https://github.com/LikeDotAudio/APK.softapp.REMOTE.WebConnector

<!-- wiki:smoke -->
**Smoke test** — ✅ PASS 2/2 since 2026-11-12 00:40 EST — [results](Documentation/%F0%9F%A7%A9Manual%20and%20Artifacts/SMOKE.md)
<!-- /wiki:smoke -->

## Documentation

- [Manual](Documentation/🧩Manual%20and%20Artifacts/MANUAL.md)
- [Contracts](Documentation/🤝Standards%20and%20Protocols/CONTRACTS.md)
- [Character](Documentation/🏛Philosophy/CHARACTER.md)
- [Development ideas](Documentation/💡Notes%20and%20Ideas/DEVELOPMENT-IDEAS.md)
