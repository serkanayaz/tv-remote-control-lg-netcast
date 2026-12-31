const express = require('express');
const request = require('supertest');
const { createRouter } = require('../routes');

function mockClient(overrides = {}) {
  return {
    tvIp: '192.168.1.100',
    session: 'test-session',
    isReachable: vi.fn().mockResolvedValue(true),
    connect: vi.fn().mockResolvedValue('test-session'),
    sendKey: vi.fn().mockResolvedValue({ ROAPError: 200 }),
    sendKeys: vi.fn().mockResolvedValue([]),
    getCurrentChannel: vi.fn().mockResolvedValue({
      chtype: 'satellite', major: 72, chname: 'minikaCOCUK',
      progName: 'MOLANG', inputSourceName: 'Uydu',
    }),
    getChannelList: vi.fn().mockResolvedValue([]),
    getVolumeInfo: vi.fn().mockResolvedValue({
      mute: false, minLevel: 0, maxLevel: 100, level: 15,
    }),
    ...overrides,
  };
}

function createApp(client) {
  const app = express();
  app.use(express.json());
  const broadcast = vi.fn();
  app.use(createRouter(client, broadcast));
  return { app, broadcast };
}

describe('GET /tv/status', () => {
  it('TV erisilebilir', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).get('/tv/status');
    expect(res.status).toBe(200);
    expect(res.body.reachable).toBe(true);
    expect(res.body.session).toBe('test-session');
  });

  it('TV erisilemez', async () => {
    const client = mockClient({ isReachable: vi.fn().mockResolvedValue(false) });
    const { app } = createApp(client);
    const res = await request(app).get('/tv/status');
    expect(res.body.reachable).toBe(false);
  });
});

describe('POST /tv/connect', () => {
  it('session doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/connect');
    expect(res.status).toBe(200);
    expect(res.body.session).toBe('test-session');
    expect(client.connect).toHaveBeenCalled();
  });
});

describe('GET /tv/channel', () => {
  it('mevcut kanal bilgisi doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).get('/tv/channel');
    expect(res.status).toBe(200);
    expect(res.body.major).toBe(72);
    expect(res.body.chname).toBe('minikaCOCUK');
  });
});

describe('GET /tv/volume', () => {
  it('ses bilgisi doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).get('/tv/volume');
    expect(res.status).toBe(200);
    expect(res.body.level).toBe(15);
    expect(res.body.mute).toBe(false);
  });
});

describe('POST /tv/key/:name', () => {
  it('gecerli tus gonderir', async () => {
    const client = mockClient();
    const { app, broadcast } = createApp(client);
    const res = await request(app).post('/tv/key/volume_up');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.code).toBe(24);
    expect(client.sendKey).toHaveBeenCalledWith(24);
    expect(broadcast).toHaveBeenCalledWith('key', { name: 'volume_up', code: 24 });
  });

  it('bilinmeyen tus 400 doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/key/nonexistent');
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Bilinmeyen tus');
  });
});

describe('POST /tv/keys', () => {
  it('birden fazla tus gonderir', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app)
      .post('/tv/keys')
      .send({ keys: ['up', 'ok'], delay: 200 });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(client.sendKeys).toHaveBeenCalledWith([12, 20], 200);
  });

  it('bos keys dizisi 400 doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app)
      .post('/tv/keys')
      .send({ keys: [] });
    expect(res.status).toBe(400);
  });
});

describe('POST /tv/channel/:number', () => {
  it('kanal numarasi ile degistirir', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/channel/72');
    expect(res.status).toBe(200);
    expect(res.body.channel).toBe('72');
    expect(client.sendKeys).toHaveBeenCalledWith([9, 4], 300);
  });

  it('sayi olmayan kanal 400 doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/channel/abc');
    expect(res.status).toBe(400);
  });
});

describe('POST /tv/volume/:action', () => {
  it('ses arttirir', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/volume/up?steps=3');
    expect(res.status).toBe(200);
    expect(res.body.steps).toBe(3);
    expect(client.sendKeys).toHaveBeenCalledWith([24, 24, 24], 200);
  });

  it('ses azaltir', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/volume/down?steps=2');
    expect(res.status).toBe(200);
    expect(client.sendKeys).toHaveBeenCalledWith([25, 25], 200);
  });

  it('gecersiz aksiyon 400 doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/volume/max');
    expect(res.status).toBe(400);
  });
});

describe('POST /tv/mute', () => {
  it('sessiz modu toggle', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/mute');
    expect(res.status).toBe(200);
    expect(client.sendKey).toHaveBeenCalledWith(26);
  });
});

describe('POST /tv/power', () => {
  it('kapatma komutu gonderir ve uyari doner', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).post('/tv/power');
    expect(res.status).toBe(200);
    expect(res.body.warning).toContain('acilamaz');
    expect(client.sendKey).toHaveBeenCalledWith(1);
  });
});

describe('GET /tv/keys', () => {
  it('tum tuslari listeler', async () => {
    const client = mockClient();
    const { app } = createApp(client);
    const res = await request(app).get('/tv/keys');
    expect(res.status).toBe(200);
    expect(res.body.power).toBe(1);
    expect(res.body.volume_up).toBe(24);
  });
});
