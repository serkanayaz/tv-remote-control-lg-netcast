const { XMLParser } = require('fast-xml-parser');

const parser = new XMLParser();
const ROAP_PORT = 8080;

class RoapClient {
  constructor(tvIp, tvPin) {
    this.tvIp = tvIp;
    this.tvPin = tvPin;
    this.session = null;
    this.baseUrl = `http://${tvIp}:${ROAP_PORT}`;
  }

  async connect() {
    const authKeyResp = await this._post('/roap/api/auth',
      '<?xml version="1.0" encoding="utf-8"?><auth><type>AuthKeyReq</type></auth>');
    if (authKeyResp.ROAPError !== 200) {
      throw new Error(`AuthKeyReq basarisiz: ${authKeyResp.ROAPError}`);
    }

    const authResp = await this._post('/roap/api/auth',
      `<?xml version="1.0" encoding="utf-8"?><auth><type>AuthReq</type><value>${this.tvPin}</value></auth>`);
    if (authResp.ROAPError !== 200) {
      throw new Error(`AuthReq basarisiz: ${authResp.ROAPError}`);
    }

    this.session = String(authResp.session);
    return this.session;
  }

  async ensureSession() {
    if (!this.session) {
      await this.connect();
    }
    return this.session;
  }

  async sendKey(keyCode) {
    await this.ensureSession();
    const resp = await this._post('/roap/api/command',
      `<?xml version="1.0" encoding="utf-8"?><command><session>${this.session}</session><name>HandleKeyInput</name><value>${keyCode}</value></command>`);
    if (resp.ROAPError !== 200) {
      if (resp.ROAPError === 401) {
        this.session = null;
        await this.ensureSession();
        return this.sendKey(keyCode);
      }
      throw new Error(`HandleKeyInput basarisiz: ${resp.ROAPError}`);
    }
    return resp;
  }

  async sendKeys(keyCodes, delayMs = 300) {
    const results = [];
    for (const code of keyCodes) {
      results.push(await this.sendKey(code));
      if (delayMs > 0) {
        await new Promise(r => setTimeout(r, delayMs));
      }
    }
    return results;
  }

  async queryData(target) {
    const resp = await this._get(`/roap/api/data?target=${target}`);
    return resp.data || resp;
  }

  async getCurrentChannel() {
    return this.queryData('cur_channel');
  }

  async getChannelList() {
    return this.queryData('channel_list');
  }

  async getVolumeInfo() {
    return this.queryData('volume_info');
  }

  async isReachable() {
    try {
      const resp = await this._get('/');
      return true;
    } catch {
      return false;
    }
  }

  async _get(path) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${this.baseUrl}${path}`, { signal: controller.signal });
      const text = await res.text();
      const parsed = parser.parse(text);
      return parsed.envelope || parsed.channel_list || parsed.data || parsed;
    } finally {
      clearTimeout(timeout);
    }
  }

  async _post(path, body) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(`${this.baseUrl}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/atom+xml' },
        body,
        signal: controller.signal,
      });
      const text = await res.text();
      const parsed = parser.parse(text);
      return parsed.envelope || parsed;
    } finally {
      clearTimeout(timeout);
    }
  }
}

module.exports = { RoapClient };
