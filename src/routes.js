const { Router } = require('express');
const { KEY_MAP, channelToKeys } = require('./keys');

function createRouter(client, broadcast) {
  const router = Router();

  // --- Durum ---

  router.get('/tv/status', async (_req, res, next) => {
    try {
      const reachable = await client.isReachable();
      res.json({
        reachable,
        session: client.session,
        ip: client.tvIp,
      });
    } catch (err) { next(err); }
  });

  router.post('/tv/connect', async (_req, res, next) => {
    try {
      const session = await client.connect();
      res.json({ session });
    } catch (err) { next(err); }
  });

  // --- Veri sorgulama ---

  router.get('/tv/channel', async (_req, res, next) => {
    try {
      const data = await client.getCurrentChannel();
      broadcast('channel', data);
      res.json(data);
    } catch (err) { next(err); }
  });

  router.get('/tv/channels', async (_req, res, next) => {
    try {
      const data = await client.getChannelList();
      res.json(data);
    } catch (err) { next(err); }
  });

  router.get('/tv/volume', async (_req, res, next) => {
    try {
      const data = await client.getVolumeInfo();
      broadcast('volume', data);
      res.json(data);
    } catch (err) { next(err); }
  });

  // --- Tus gonderme ---

  router.post('/tv/key/:name', async (req, res, next) => {
    try {
      const name = req.params.name.toLowerCase();
      const code = KEY_MAP[name];
      if (code === undefined) {
        return res.status(400).json({
          error: `Bilinmeyen tus: ${name}`,
          available: Object.keys(KEY_MAP),
        });
      }
      await client.sendKey(code);
      broadcast('key', { name, code });
      res.json({ ok: true, key: name, code });
    } catch (err) { next(err); }
  });

  router.post('/tv/keys', async (req, res, next) => {
    try {
      const { keys, delay } = req.body;
      if (!Array.isArray(keys) || keys.length === 0) {
        return res.status(400).json({ error: 'keys dizisi gerekli' });
      }
      const codes = keys.map(k => {
        const code = KEY_MAP[k.toLowerCase()];
        if (code === undefined) throw new Error(`Bilinmeyen tus: ${k}`);
        return code;
      });
      await client.sendKeys(codes, delay || 300);
      broadcast('keys', { keys, codes });
      res.json({ ok: true, keys, codes });
    } catch (err) { next(err); }
  });

  // --- Kanal degistirme ---

  router.post('/tv/channel/:number', async (req, res, next) => {
    try {
      const num = req.params.number;
      if (!/^\d+$/.test(num)) {
        return res.status(400).json({ error: 'Kanal numarasi sayi olmali' });
      }
      const codes = channelToKeys(num);
      await client.sendKeys(codes, 300);
      broadcast('channel_change', { channel: num });
      res.json({ ok: true, channel: num });
    } catch (err) { next(err); }
  });

  // --- Ses kontrolu ---

  router.post('/tv/volume/:action', async (req, res, next) => {
    try {
      const action = req.params.action.toLowerCase();
      if (action === 'up') {
        const steps = parseInt(req.query.steps) || 1;
        const codes = Array(steps).fill(KEY_MAP.volume_up);
        await client.sendKeys(codes, 200);
        res.json({ ok: true, action: 'volume_up', steps });
      } else if (action === 'down') {
        const steps = parseInt(req.query.steps) || 1;
        const codes = Array(steps).fill(KEY_MAP.volume_down);
        await client.sendKeys(codes, 200);
        res.json({ ok: true, action: 'volume_down', steps });
      } else {
        return res.status(400).json({ error: 'Gecersiz aksiyon. up veya down kullanin.' });
      }
    } catch (err) { next(err); }
  });

  router.post('/tv/mute', async (_req, res, next) => {
    try {
      await client.sendKey(KEY_MAP.mute);
      broadcast('mute', {});
      res.json({ ok: true });
    } catch (err) { next(err); }
  });

  router.post('/tv/power', async (_req, res, next) => {
    try {
      await client.sendKey(KEY_MAP.power);
      broadcast('power', {});
      res.json({ ok: true, warning: 'TV kapatildi. Ag uzerinden tekrar acilamaz.' });
    } catch (err) { next(err); }
  });

  // --- Tus listesi ---

  router.get('/tv/keys', (_req, res) => {
    res.json(KEY_MAP);
  });

  return router;
}

module.exports = { createRouter };
