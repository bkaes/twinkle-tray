const net = require('net');

const PIPE_PATH = '\\\\.\\pipe\\twinkle-tray\\cmds';
const TIMEOUT_MS = 5000;

/**
 * Send a JSON command to Twinkle Tray's named pipe and return the response.
 */
function send(command) {
  return new Promise((resolve, reject) => {
    const client = net.connect(PIPE_PATH, () => {
      client.write(JSON.stringify(command));
    });

    let data = '';
    const timer = setTimeout(() => {
      client.destroy();
      reject(new Error('Twinkle Tray pipe timeout'));
    }, TIMEOUT_MS);

    client.on('data', chunk => {
      data += chunk.toString();
    });

    client.on('end', () => {
      clearTimeout(timer);
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve(data);
      }
    });

    client.on('error', err => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

/**
 * Get a list of all connected monitors.
 * Returns the monitors object keyed by internal ID.
 */
function listMonitors() {
  return send({ type: 'list' });
}

/**
 * Set an arbitrary VCP code on a monitor.
 * @param {string} monitor - Monitor hardware ID (e.g. "DEL4310")
 * @param {number|string} vcp - VCP code (hex string like "0xE9" or integer)
 * @param {number} value - Value to set
 */
function setVCP(monitor, vcp, value) {
  return send({
    type: 'setvcp',
    monitor,
    vcp: typeof vcp === 'string' ? vcp : vcp.toString(),
    value: parseInt(value, 10)
  });
}

/**
 * Set brightness on a monitor.
 * @param {string} monitor - Monitor ID, or "all" for all monitors
 * @param {number} value - Brightness value (0-100 for set, ±N for offset)
 * @param {string} mode - "set" for absolute, "offset" for relative
 */
function setBrightness(monitor, value, mode = 'set') {
  return send({
    type: 'set',
    monitor,
    vcp: 'brightness',
    value: parseInt(value, 10),
    mode
  });
}

/**
 * Force Twinkle Tray to re-scan monitors.
 */
function refresh() {
  return send({ type: 'refresh' });
}

/**
 * Get a property of a specific monitor.
 * @param {string} monitor - Monitor ID
 * @param {string} property - Property name (brightness, contrast, name, etc.)
 */
function getProperty(monitor, property) {
  return send({ type: 'get', monitor, property });
}

module.exports = { send, listMonitors, setVCP, setBrightness, refresh, getProperty };
