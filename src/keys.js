const KEY_MAP = {
  // Navigasyon
  up: 12, down: 13, left: 14, right: 15,
  ok: 20, back: 23, exit: 412, home: 21,
  menu: 22, quick_menu: 405,

  // Kanal
  channel_up: 27, channel_down: 28, prev_channel: 403,
  fav_channel: 404, program_list: 50, epg: 44, live: 43,

  // Rakamlar
  '0': 2, '1': 3, '2': 4, '3': 5, '4': 6,
  '5': 7, '6': 8, '7': 9, '8': 10, '9': 11,
  dash: 402,

  // Ses
  volume_up: 24, volume_down: 25, mute: 26,
  av_mode: 410, audio_desc: 407,

  // Medya
  play: 33, pause: 34, stop: 35, ff: 36, rew: 37,
  skip_ff: 38, skip_rew: 39, rec: 40, rec_list: 41,

  // Goruntu
  aspect: 46, '3d': 400, '3d_lr': 401,
  energy_save: 409, pip: 48, pip_ch_up: 414,
  pip_ch_down: 415, switch_video: 416,

  // Renkli tuslar & teletekst
  red: 31, green: 30, yellow: 32, blue: 29,
  text: 51, text_option: 406, subtitle: 49, mark: 52,

  // Giris & uygulamalar
  ext_input: 47, netcast: 408, apps: 417, simplink: 411,

  // Sistem
  power: 1, info: 45, reserve: 413,
};

function channelToKeys(channelNumber) {
  return String(channelNumber).split('').map(digit => {
    const code = KEY_MAP[digit];
    if (code === undefined) throw new Error(`Gecersiz rakam: ${digit}`);
    return code;
  });
}

module.exports = { KEY_MAP, channelToKeys };
