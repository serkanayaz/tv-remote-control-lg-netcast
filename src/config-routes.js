const { Router } = require('express');
const fs = require('fs');
const path = require('path');

const ENV_PATH = path.resolve(__dirname, '..', '.env');
const ALLOWED_KEYS = ['TV_IP', 'TV_PIN', 'HOST', 'PORT'];

function parseEnv() {
  const content = fs.readFileSync(ENV_PATH, 'utf-8');
  const config = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed.slice(eqIdx + 1).trim();
    config[key] = value;
  }
  return config;
}

function writeEnv(config) {
  const lines = ALLOWED_KEYS
    .filter(k => config[k] !== undefined)
    .map(k => `${k}=${config[k]}`);
  fs.writeFileSync(ENV_PATH, lines.join('\n') + '\n', 'utf-8');
}

function createConfigRouter(client) {
  const router = Router();

  router.get('/config', (_req, res) => {
    try {
      const config = parseEnv();
      res.json(config);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.get('/config/:key', (req, res) => {
    const key = req.params.key.toUpperCase();
    if (!ALLOWED_KEYS.includes(key)) {
      return res.status(400).json({ error: `Gecersiz ayar: ${key}`, allowed: ALLOWED_KEYS });
    }
    try {
      const config = parseEnv();
      res.json({ key, value: config[key] || null });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.put('/config/:key', (req, res) => {
    const key = req.params.key.toUpperCase();
    if (!ALLOWED_KEYS.includes(key)) {
      return res.status(400).json({ error: `Gecersiz ayar: ${key}`, allowed: ALLOWED_KEYS });
    }
    const { value } = req.body;
    if (value === undefined || value === null) {
      return res.status(400).json({ error: 'value alani gerekli' });
    }

    try {
      const config = parseEnv();
      const oldValue = config[key];
      config[key] = String(value);
      writeEnv(config);

      if (key === 'TV_IP') {
        client.tvIp = String(value);
        client.baseUrl = `http://${value}:8080`;
        client.session = null;
      } else if (key === 'TV_PIN') {
        client.tvPin = String(value);
        client.session = null;
      }

      res.json({ ok: true, key, oldValue, newValue: String(value), restart: key === 'HOST' || key === 'PORT' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.put('/config', (req, res) => {
    const updates = req.body;
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ error: 'JSON body gerekli' });
    }

    const invalid = Object.keys(updates).filter(k => !ALLOWED_KEYS.includes(k.toUpperCase()));
    if (invalid.length > 0) {
      return res.status(400).json({ error: `Gecersiz ayarlar: ${invalid.join(', ')}`, allowed: ALLOWED_KEYS });
    }

    try {
      const config = parseEnv();
      const changes = {};
      let needsRestart = false;

      for (const [k, v] of Object.entries(updates)) {
        const key = k.toUpperCase();
        changes[key] = { oldValue: config[key], newValue: String(v) };
        config[key] = String(v);
        if (key === 'HOST' || key === 'PORT') needsRestart = true;
      }

      writeEnv(config);

      if (config.TV_IP) {
        client.tvIp = config.TV_IP;
        client.baseUrl = `http://${config.TV_IP}:8080`;
      }
      if (config.TV_PIN) {
        client.tvPin = config.TV_PIN;
      }
      if (updates.TV_IP || updates.TV_PIN) {
        client.session = null;
      }

      res.json({ ok: true, changes, restart: needsRestart });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}

module.exports = { createConfigRouter };
