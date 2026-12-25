# Character: REMOTE.WebConnector

A connector that is polite about other people's networks.

## What it cares about
- **No silent fallback.** The comment at `connector.js:177` says: "Only the address somebody typed or picked. No fallback: a silent public echo would carry every typed frame off the bench."
- **Errors with a way back.** With no address, the log line says where to put one (`connector.js:180`): "Put a ws:// or wss:// address in the bar first (the public echo is a preset you can ...)".
- **Honest frames.** The notice above the frame prints the sandbox in force.

## Its voice
The header calls itself "APK.audio Universal Web & Service Gateway". The log prefixes are
terse (`[ERR]`).

## Odd choices
- The pure decisions sit at the top of the script and are exported, so node can test routing without a browser.
- The page has presets for several project sites and for a public echo, but the echo is never chosen for you.

## A scar, open
`sendApiRequest` is an `async function` inside the `if (typeof document !== 'undefined')` block of
`connector.js`. A function declared in a block is not global for `async` functions, but the button
calls it from an `onclick` attribute. The click throws `ReferenceError`. The four node tests do not
load the page, so they pass.
