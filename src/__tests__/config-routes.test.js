const fs = require('fs');
const path = require('path');
const express = require('express');
const request = require('supertest');
const { createConfigRouter } = require('../config-routes');

const ENV_PATH = path.resolve(__dirname, '..', '..', '.env');
let originalEnv;

function mockClient() {
  return {
    tvIp: '192.168.1.100',
    tvPin: '299129',
    baseUrl: 'http://192.168.1.100:8080',
    session: 'test-session',
  };
}

function createApp(client) {
  const app = express();
  app.use(express.json());
  app.use(createConfigRouter(client));
  return app;
}

beforeEach(() => {
  originalEnv = fs.readFileSync(ENV_PATH, 'utf-8');
});

afterEach(() => {
  fs.writeFileSync(ENV_PATH, originalEnv, 'utf-8');
});

describe('GET /config', () => {
  it('tum ayarlari doner', async () => {
    const app = createApp(mockClient());
    const res = await request(app).get('/config');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('TV_IP');
    expect(res.body).toHaveProperty('TV_PIN');
    expect(res.body).toHaveProperty('HOST');
    expect(res.body).toHaveProperty('PORT');
  });
});

describe('GET /config/:key', () => {
  it('tek ayar doner', async () => {
    const app = createApp(mockClient());
    const res = await request(app).get('/config/TV_IP');
    expect(res.status).toBe(200);
    expect(res.body.key).toBe('TV_IP');
    expect(res.body.value).toBe('192.168.1.100');
  });

  it('kucuk harfle de calisir', async () => {
    const app = createApp(mockClient());
    const res = await request(app).get('/config/tv_ip');
    expect(res.status).toBe(200);
    expect(res.body.key).toBe('TV_IP');
  });

  it('gecersiz anahtar 400 doner', async () => {
    const app = createApp(mockClient());
    const res = await request(app).get('/config/INVALID_KEY');
    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Gecersiz ayar');
  });
});

describe('PUT /config/:key', () => {
  it('TV_IP degistirir ve client gunceller', async () => {
    const client = mockClient();
    const app = createApp(client);
    const res = await request(app)
      .put('/config/TV_IP')
      .send({ value: '192.168.1.200' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.oldValue).toBe('192.168.1.100');
    expect(res.body.newValue).toBe('192.168.1.200');
    expect(client.tvIp).toBe('192.168.1.200');
    expect(client.session).toBeNull();

    const env = fs.readFileSync(ENV_PATH, 'utf-8');
    expect(env).toContain('TV_IP=192.168.1.200');
  });

  it('PORT degistirince restart: true doner', async () => {
    const client = mockClient();
    const app = createApp(client);
    const res = await request(app)
      .put('/config/PORT')
      .send({ value: '4400' });
    expect(res.body.restart).toBe(true);
  });

  it('value olmadan 400 doner', async () => {
    const app = createApp(mockClient());
    const res = await request(app)
      .put('/config/TV_IP')
      .send({});
    expect(res.status).toBe(400);
  });
});

describe('PUT /config (toplu)', () => {
  it('birden fazla ayar degistirir', async () => {
    const client = mockClient();
    const app = createApp(client);
    const res = await request(app)
      .put('/config')
      .send({ TV_IP: '10.0.0.50', TV_PIN: '111111' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.changes.TV_IP.newValue).toBe('10.0.0.50');
    expect(res.body.changes.TV_PIN.newValue).toBe('111111');
    expect(client.tvIp).toBe('10.0.0.50');
    expect(client.tvPin).toBe('111111');
    expect(client.session).toBeNull();
  });

  it('gecersiz anahtar icerirse 400 doner', async () => {
    const app = createApp(mockClient());
    const res = await request(app)
      .put('/config')
      .send({ TV_IP: '10.0.0.1', BAD_KEY: 'x' });
    expect(res.status).toBe(400);
  });

  it('HOST ve PORT gonderilmezse mevcut degerlerini korur', async () => {
    const client = mockClient();
    const app = createApp(client);

    const before = await request(app).get('/config');
    const origHost = before.body.HOST;
    const origPort = before.body.PORT;

    const res = await request(app)
      .put('/config')
      .send({ TV_IP: '10.0.0.99', TV_PIN: '000000' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);

    const after = await request(app).get('/config');
    expect(after.body.HOST).toBe(origHost);
    expect(after.body.PORT).toBe(origPort);
    expect(after.body.TV_IP).toBe('10.0.0.99');
    expect(after.body.TV_PIN).toBe('000000');
  });
});
