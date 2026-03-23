/**
 * Shared Property Inspector utilities for Twinkle Tray Stream Deck plugin.
 *
 * The SD SDK provides these globals on the PI page:
 *   - $SD  (connectElgatoStreamDeckSocket is called for us in SDKv2)
 *
 * We keep it simple: plain vanilla JS, no build step.
 */

// ---------------------------------------------------------------------------
// Well-known VCP presets
// ---------------------------------------------------------------------------

const VCP_PRESETS = {
  '0xE9': {
    name: 'PBP / PIP Mode',
    values: [
      { value: 0, label: 'Off (Full Screen)' },
      { value: 36, label: 'PBP 50/50' },
      { value: 39, label: 'PBP 20/80' },
      { value: 40, label: 'PBP 80/20' },
      { value: 41, label: 'PBP 25/75' },
      { value: 42, label: 'PBP 75/25' },
      { value: 33, label: 'PIP Small' },
      { value: 34, label: 'PIP Large' },
      { value: 1, label: 'Toggle PIP Size' },
      { value: 2, label: 'Toggle PIP Quadrant' }
    ]
  },
  '0x60': {
    name: 'Input Source',
    values: [
      { value: 15, label: 'DisplayPort-1' },
      { value: 16, label: 'DisplayPort-2' },
      { value: 17, label: 'HDMI-1' },
      { value: 18, label: 'HDMI-2' },
      { value: 27, label: 'USB-C' }
    ]
  },
  '0xE8': {
    name: 'PBP Secondary Input',
    values: [
      { value: 15, label: 'DisplayPort' },
      { value: 17, label: 'HDMI-1' },
      { value: 18, label: 'HDMI-2' },
      { value: 27, label: 'USB-C' }
    ]
  },
  '0xD6': {
    name: 'Power Mode',
    values: [
      { value: 1, label: 'On' },
      { value: 4, label: 'Standby' },
      { value: 5, label: 'Off' }
    ]
  },
  '0x8D': {
    name: 'Audio Mute',
    values: [
      { value: 1, label: 'Mute' },
      { value: 2, label: 'Unmute' }
    ]
  },
  '0xE5': {
    name: 'Swap Video Sources',
    values: [
      { value: 0xF001, label: 'Swap' }
    ]
  },
  '0xE7': {
    name: 'Swap USB Hub',
    values: [
      { value: 0xFF00, label: 'Swap' }
    ]
  },
  '0x10': { name: 'Brightness', values: [] },
  '0x12': { name: 'Contrast', values: [] },
  '0x62': { name: 'Audio Volume', values: [] }
};

// Common VCP codes for the dropdown
const VCP_CODES = [
  { code: '0xE9', label: 'PBP / PIP Mode (0xE9)' },
  { code: '0x60', label: 'Input Source (0x60)' },
  { code: '0xE8', label: 'PBP Secondary Input (0xE8)' },
  { code: '0xE5', label: 'Swap Video Sources (0xE5)' },
  { code: '0xE7', label: 'Swap USB Hub (0xE7)' },
  { code: '0x10', label: 'Brightness (0x10)' },
  { code: '0x12', label: 'Contrast (0x12)' },
  { code: '0x62', label: 'Audio Volume (0x62)' },
  { code: '0x8D', label: 'Audio Mute (0x8D)' },
  { code: '0xD6', label: 'Power Mode (0xD6)' },
  { code: 'custom', label: 'Custom VCP Code…' }
];

// ---------------------------------------------------------------------------
// SD SDK v2 PI connection boilerplate
// ---------------------------------------------------------------------------

let sdWebSocket = null;
let sdUUID = '';
let sdActionInfo = null;
let sdSettings = {};

/**
 * Called by Stream Deck SDK to initialize the PI.
 */
function connectElgatoStreamDeckSocket(port, propertyInspectorUUID, registerEvent, info, actionInfo) {
  sdUUID = propertyInspectorUUID;
  sdActionInfo = JSON.parse(actionInfo);
  sdSettings = sdActionInfo?.payload?.settings || {};

  sdWebSocket = new WebSocket(`ws://127.0.0.1:${port}`);

  sdWebSocket.onopen = () => {
    sdWebSocket.send(JSON.stringify({ event: registerEvent, uuid: sdUUID }));
    // Ask plugin for monitors
    sendToPlugin({ event: 'requestMonitors' });
    // Populate form with existing settings
    if (typeof onSettingsLoaded === 'function') {
      onSettingsLoaded(sdSettings);
    }
  };

  sdWebSocket.onmessage = (evt) => {
    const msg = JSON.parse(evt.data);
    if (msg.event === 'sendToPropertyInspector') {
      if (typeof onPluginMessage === 'function') {
        onPluginMessage(msg.payload);
      }
    } else if (msg.event === 'didReceiveSettings') {
      sdSettings = msg.payload?.settings || {};
      if (typeof onSettingsLoaded === 'function') {
        onSettingsLoaded(sdSettings);
      }
    }
  };
}

function sendToPlugin(payload) {
  if (!sdWebSocket) return;
  sdWebSocket.send(JSON.stringify({
    event: 'sendToPlugin',
    action: sdActionInfo?.action,
    context: sdUUID,
    payload
  }));
}

function saveSettings(settings) {
  sdSettings = { ...sdSettings, ...settings };
  if (!sdWebSocket) return;
  sdWebSocket.send(JSON.stringify({
    event: 'setSettings',
    context: sdUUID,
    payload: sdSettings
  }));
}

// ---------------------------------------------------------------------------
// DOM Helpers
// ---------------------------------------------------------------------------

function populateSelect(selectEl, options, selectedValue) {
  selectEl.innerHTML = '';
  for (const opt of options) {
    const el = document.createElement('option');
    el.value = opt.value;
    el.textContent = opt.label;
    if (String(opt.value) === String(selectedValue)) el.selected = true;
    selectEl.appendChild(el);
  }
}

function populateMonitorSelect(selectEl, monitors, selectedId) {
  const options = [
    { value: '', label: '— Select Monitor —' },
    ...monitors.map(m => ({ value: m.name || m.id, label: m.name || m.id }))
  ];
  populateSelect(selectEl, options, selectedId);
}
