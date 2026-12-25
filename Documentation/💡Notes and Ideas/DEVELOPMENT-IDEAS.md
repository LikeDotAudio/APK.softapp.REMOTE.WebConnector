# Development ideas: REMOTE.WebConnector

Ideas visible in the code. Not a plan; work lives in the root `roadmap.htm`.

- **One gateway for many surfaces.** Frame, REST, WebSocket and network facts share one address bar, so an operator learns one tool.
- **Presets from the node.** `GET /plugins` turns what the node knows into one-click targets. The list stays correct without edits.
- **Decisions apart from the page.** `routeFor`, `sandboxFor` and `presetsFrom` are testable without a DOM. A DOM test would also have caught the REST button fault.
- **Silence is not consent.** The rule against a default public echo can apply to any tool that sends typed data somewhere.
