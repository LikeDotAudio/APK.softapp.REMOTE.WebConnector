# Remote Web Connector user manual

## Purpose
The Remote Web Connector is one page with four tools. You can frame a web page, send HTTP requests,
talk to a WebSocket and read network notes.

## Before you start
- You need a current browser.
- To use the presets, serve the page over HTTP. A page opened from disk has no presets.

## Start
1. Open the Launch Pad.
2. Select **Remote Web Connector**.

As an alternative, open `index.html` of this folder from a web server.

## Frame a web page
1. Select the **Web Viewport** tab.
2. Type an address in the address bar, or select a preset.
3. Load the address.
4. Read the notice above the frame. The notice shows the sandbox rules in force.
5. To leave the frame, select **External Tab**.

## Send an HTTP request
WARNING: In this version, the **Send HTTP Request** button does nothing. The browser console shows `sendApiRequest is not defined`.

1. Select the **REST / API Tester** tab.
2. Use another tool for HTTP requests until someone corrects the fault.

## Talk to a WebSocket
1. Type a `ws://` or `wss://` address in the address bar.
2. Select the **WebSocket Stream** tab.
3. Select the connect button.
4. Type a message and send it.
5. Read the log. Each line has a time stamp.

CAUTION: A public echo server receives all the text that you send. Do not send secrets to it.

## The screen
The picture shows the viewport with the Drone Kiln framed in it.

![Web Connector framing another softapp](../📸Shots/viewport.png)

| Tab | Function |
|---|---|
| Web Viewport | Shows a site in a sandboxed frame. |
| REST / API Tester | Builds a request. The send button does not work in this version. |
| WebSocket Stream | Opens a socket and shows the frames. |
| Network Health | Shows what the node answered at `GET /plugins`, and notes. |

## Troubleshooting
| Problem | Cause | Action |
|---|---|---|
| The frame is empty | The site refuses to be framed | Select **External Tab**. |
| No presets appear | The page runs from disk | Serve the folder over HTTP. |
| Connect only writes an error line | The address bar has no `ws://` or `wss://` address | Type the address, or select the echo preset. |
| Send HTTP Request does nothing | Known fault in `connector.js` | Use a command line tool such as curl. |

## Limits
- The page stores nothing and publishes nothing to the bus.
- Frames from other sites keep their own origin rules.
