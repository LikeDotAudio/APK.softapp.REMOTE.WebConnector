# 🌐 REMOTE.WebConnector — Remote Website & API Gateway

A comprehensive softapp within the `APK.audio` ecosystem for connecting to remote websites, web services, hardware management interfaces, and live streaming sockets.

## Key Features

- **Embedded Web Viewport**: Sandboxed frame with responsive device simulation (Desktop 1920x1080, Tablet 768x1024, Mobile 375x812, Fluid), zoom controls, security header detection, and direct tab escape.
- **Preconfigured Shortcuts**: Quick launch into local and remote dashboards including SPOG (`http://127.0.0.1:5173`), CAD Editor (`https://cad.like.audio`), Main Site (`https://apk.audio`), Beskar2D2 Astromech (`https://beskar2d2.com`), and Network Switch Managers.
- **REST / HTTP API Tester**: Inspect endpoints with customizable verbs (`GET`, `POST`, `PUT`, `DELETE`, `PATCH`), headers, JSON payloads, roundtrip latency timers, status badges, and pretty-printed response trees.
- **Live WebSocket Channel**: Connect directly to `ws://` or `wss://` endpoints, stream real-time JSON packets, send test messages, and monitor incoming event buses.
- **MQTT Bridge Telemetry**: Publishes gateway status onto `APK.audio/Gui/Softapps/RemoteWeb/Status`.
