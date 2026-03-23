# Stream Deck Plugin for Twinkle Tray — Implementation Plan

## Overview

Build an OpenDeck-compatible (Stream Deck SDK v2) plugin that gives full DDC/CI control over monitors from the Stream Deck. The plugin communicates with Twinkle Tray's **existing named pipe server** (`\\.\pipe\twinkle-tray\cmds`) — no changes needed to Twinkle Tray itself.

## Plugin Architecture

```
Stream Deck / OpenDeck
    ↕ WebSocket (SD SDK protocol)
Plugin (Node.js)
    ↕ Named Pipe JSON messages
Twinkle Tray (already running)
```

## Actions

### 1. `Set VCP Value` (primary action)
The workhorse action. Sends any VCP code + value to any monitor.

- **Settings (Property Inspector):**
  - Monitor selector (dropdown, populated from `list` command)
  - VCP code (dropdown of common codes + freeform hex input):
    - Brightness (0x10), Contrast (0x12), Volume (0x62)
    - Input Source (0x60), Power Mode (0xD6), Audio Mute (0x8D)
    - PBP Mode (0xE9), PBP Secondary Input (0xE8)
    - Swap Video (0xE5), Swap USB (0xE7)
    - Custom (user enters hex code)
  - Value (numeric input, or dropdown of presets when a known VCP code is selected)
  - Button label override (optional text shown on key)

- **Key press behavior:** Sends `setvcp` command via named pipe
- **Button title:** Shows label (e.g. "PBP 50/50", "DP1", "Mute")

### 2. `Set Brightness` (convenience action)
Simplified brightness-specific action with offset support.

- **Settings:**
  - Monitor selector (dropdown, or "All Monitors")
  - Mode: `set` (absolute) or `offset` (relative ±)
  - Value: number (0-100 for set, ±N for offset)

- **Key press behavior:** Sends `set` command with `vcp: "brightness"`

### 3. `Refresh Monitors`
Triggers a monitor re-scan.

- **No settings needed**
- **Key press behavior:** Sends `refresh` command

## Project Structure

```
streamdeck-twinkle-tray/
├── manifest.json               # SD SDK v2 manifest
├── bin/
│   └── plugin.js               # Main plugin entry point
├── pi/
│   ├── set-vcp.html            # Property Inspector for Set VCP
│   ├── set-brightness.html     # Property Inspector for Set Brightness
│   └── pi.js                   # Shared PI logic
├── assets/
│   ├── plugin-icon.png         # 256×256 plugin icon
│   ├── plugin-icon@2x.png      # 512×512 plugin icon
│   ├── set-vcp.png             # Action icon
│   ├── set-brightness.png      # Action icon
│   └── refresh.png             # Action icon
└── lib/
    └── twinkle-tray-client.js  # Named pipe communication client
```

## Key Implementation Details

### Named Pipe Client (`lib/twinkle-tray-client.js`)

```js
// Uses Node.js `net` module to connect to Twinkle Tray's named pipe
const net = require('net');
const PIPE_PATH = '\\\\.\\pipe\\twinkle-tray\\cmds';

async function send(command) {
  return new Promise((resolve, reject) => {
    const client = net.connect(PIPE_PATH, () => {
      client.write(JSON.stringify(command));
    });
    client.on('data', data => { resolve(JSON.parse(data)); client.end(); });
    client.on('error', reject);
  });
}
```

Commands used:
| Command | Purpose |
|---------|---------|
| `{ type: "list" }` | Get all monitors for dropdown population |
| `{ type: "setvcp", monitor, vcp, value }` | Set any VCP code |
| `{ type: "set", monitor, vcp: "brightness", value, mode }` | Set brightness (with offset support) |
| `{ type: "refresh" }` | Re-scan monitors |

### Plugin Entry Point (`bin/plugin.js`)

Standard SD SDK v2 WebSocket plugin:
1. Parse CLI args (`-port`, `-pluginUUID`, `-registerEvent`, `-info`)
2. Connect WebSocket to SD on provided port
3. Send registration event
4. Handle `keyDown` events → dispatch named pipe commands based on action + settings
5. On `willAppear` → query monitors, update button title/image if needed
6. On `propertyInspectorDidAppear` → send monitor list to PI via `sendToPropertyInspector`

### Property Inspector (`pi/set-vcp.html`)

- On load, receives monitor list from plugin via `sendToPlugin`/`sendToPropertyInspector` messaging
- VCP code dropdown shows common codes; selecting one updates the value field with relevant presets:
  - PBP Mode → shows: Off, 50/50, 20/80, 80/20, 25/75, 75/25
  - Input Source → shows: DP-1, DP-2, HDMI-1, HDMI-2, USB-C
  - Power Mode → shows: On, Standby, Off
  - Audio Mute → shows: Mute, Unmute
  - Custom → shows raw numeric input
- Uses Elgato's SDPI Components CSS for consistent styling

### Manifest (`manifest.json`)

```json
{
  "Author": "Brad",
  "Name": "Twinkle Tray",
  "Description": "Control monitor brightness, PBP, inputs, and DDC/CI features",
  "UUID": "com.twinkletray.streamdeck",
  "Version": "1.0.0.0",
  "CodePath": "bin/plugin.js",
  "Icon": "assets/plugin-icon",
  "SDKVersion": 2,
  "Software": { "MinimumVersion": "6.4" },
  "OS": [{ "Platform": "windows", "MinimumVersion": "10" }],
  "Nodejs": { "Version": "20" },
  "Actions": [
    {
      "UUID": "com.twinkletray.streamdeck.setvcp",
      "Name": "Set VCP Value",
      "Icon": "assets/set-vcp",
      "PropertyInspectorPath": "pi/set-vcp.html",
      "States": [{ "Image": "assets/set-vcp" }]
    },
    {
      "UUID": "com.twinkletray.streamdeck.brightness",
      "Name": "Set Brightness",
      "Icon": "assets/set-brightness",
      "PropertyInspectorPath": "pi/set-brightness.html",
      "States": [{ "Image": "assets/set-brightness" }]
    },
    {
      "UUID": "com.twinkletray.streamdeck.refresh",
      "Name": "Refresh Monitors",
      "Icon": "assets/refresh",
      "States": [{ "Image": "assets/refresh" }]
    }
  ]
}
```

## Implementation Steps

1. **Scaffold the plugin** — Create directory structure, manifest.json, and placeholder files
2. **Build named pipe client** — `lib/twinkle-tray-client.js` with `send()`, `listMonitors()`, `setVCP()`, `setBrightness()`, `refresh()` helpers
3. **Build plugin core** — `bin/plugin.js` with WebSocket connection, registration, event handling
4. **Build Property Inspectors** — HTML/JS for Set VCP and Set Brightness with dynamic dropdowns
5. **Create placeholder icons** — Simple SVG-based icons for each action (can be replaced with proper icons later)
6. **Test with OpenDeck** — Install plugin and verify all actions work

## What Does NOT Change

- No modifications to Twinkle Tray's codebase
- The named pipe server is already running by default (`pipe.start()` at line 5141 of electron.js)
- No authentication needed for named pipe (unlike UDP which requires `udpKey`)

## Future Enhancements (not in scope now)

- Toggle action (read current VCP, flip between two values)
- Brightness display on key (show current % on the button)
- Multi-action macros (e.g. "Switch to PBP 50/50 + set DP1 left + USB-C right")
- Dial support for Stream Deck+ (rotate to adjust brightness)
