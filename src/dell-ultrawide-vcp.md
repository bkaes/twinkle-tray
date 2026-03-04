# Dell Ultrawide Monitor DDC/CI VCP Reference

## Monitor Info

- **Hardware ID**: DEL4310 (and aliases: DEL4312, DEL4313, DEL4314, DEL4315, DEL4316)
- **Type**: Dell Ultrawide (likely U3423WE or similar)
- **Connection**: DDC/CI over DisplayPort/USB-C

## VCP Codes

### Standard Codes (MCCS v2.2a)

| VCP Code | Name | Range | Notes |
|----------|------|-------|-------|
| `0x10` | Brightness/Luminance | 0-100 | Primary brightness control |
| `0x12` | Contrast | 0-100 | |
| `0x13` | Backlight Control | 0-100 | Alternative brightness |
| `0x62` | Audio Speaker Volume | 0-100 | |
| `0x8D` | Audio Mute | 1=Mute, 2=Unmute | |
| `0xD6` | Power Mode | 1=On, 4=Standby, 5=Off | Use with caution |
| `0x60` | Input Source | See below | |

### Input Source (0x60)

| Value | Input |
|-------|-------|
| 15 (0x0F) | DisplayPort-1 |
| 16 (0x10) | DisplayPort-2 |
| 17 (0x11) | HDMI-1 |
| 18 (0x12) | HDMI-2 |
| 27 (0x1B) | USB-C |

### PBP / PIP Mode (0xE9)

Controls the monitor's split-screen PBP and Picture-in-Picture modes.

**PBP (Split Screen)**

| Value | Mode | Description |
|-------|------|-------------|
| 0 | Off | Single full-screen display |
| 36 (0x24) | **50/50 split** | Equal split, two halves |
| 39 (0x27) | 20/80 split | Small left, large right |
| 40 (0x28) | 80/20 split | Large left, small right |
| 41 (0x29) | 25/75 split | Quarter left, three-quarter right |
| 42 (0x2A) | 75/25 split | Three-quarter left, quarter right |

**PIP (Picture-in-Picture)**

| Value | Mode | Description |
|-------|------|-------------|
| 33 (0x21) | PIP small | Small overlay window |
| 34 (0x22) | PIP large | Large overlay window |
| 1 | Toggle PIP size | Cycles small/large |
| 2 | Toggle PIP quadrant | Cycles PIP corner position |

**Note**: When switching PBP modes, Windows will freeze briefly while it
re-detects the display configuration. This is normal Windows behavior.

### PBP Secondary Input Source (0xE8)

When PBP is active, this controls which input is shown on the secondary side.

| Value | Input |
|-------|-------|
| 15 (0x0F) | DisplayPort |
| 17 (0x11) | HDMI-1 |
| 18 (0x12) | HDMI-2 |
| 27 (0x1B) | USB-C |

### Swap / Toggle in PBP/PIP (0xE5, 0xE7)

Used when PBP or PIP is active to swap sources and USB without changing mode.

| VCP Code | Value | Function |
|----------|-------|----------|
| `0xE5` | 0xF001 | **Swap video sources** (left/right in PBP, main/pip in PIP) |
| `0xE7` | 0xFF00 | **Swap USB hub** target (switches which input gets USB peripherals) |

These are especially useful for KVM-like switching — swap which PC gets
keyboard/mouse without changing PBP layout.

## Twinkle Tray Configuration

In `settings-dev.json` (or `settings.json`), these are configured under:

```json
{
  "monitorFeatures": {
    "DEL4310": {
      "0xE9": true
    }
  },
  "monitorFeaturesSettings": {
    "DEL4310": {
      "0xE9": {
        "controlType": "buttons",
        "customName": "PBP",
        "buttonModes": [
          { "value": 0, "label": "", "icon": "e733" },
          { "value": 36, "label": "50/50" },
          { "value": 39, "label": "20/80" },
          { "value": 40, "label": "80/20" },
          { "value": 41, "label": "25/75" }
        ]
      }
    }
  },
  "monitorGroups": {
    "DEL4310": ["DEL4310", "DEL4312", "DEL4313", "DEL4314", "DEL4315", "DEL4316"]
  }
}
```

## Monitor Group Linking

The Dell ultrawide can appear with different hardware IDs depending on:
- Which port it's connected to
- Docking station configuration
- PBP mode (each virtual display gets its own ID)

The `monitorGroups` setting links these IDs together so they all share
the same DDC/CI feature settings.

## Testing VCP Values

To test VCP values from the command line using Twinkle Tray:

```
"Twinkle Tray.exe" --MonitorID="DEL4310" --VCP="0xE9:36"
```

This sends VCP code 0xE9 with value 36 (50/50 PBP mode).
