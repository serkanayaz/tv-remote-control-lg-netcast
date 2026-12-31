const { KEY_MAP, channelToKeys } = require('../keys');

describe('KEY_MAP', () => {
  it('tum navigasyon tuslari tanimli', () => {
    expect(KEY_MAP.up).toBe(12);
    expect(KEY_MAP.down).toBe(13);
    expect(KEY_MAP.left).toBe(14);
    expect(KEY_MAP.right).toBe(15);
    expect(KEY_MAP.ok).toBe(20);
    expect(KEY_MAP.back).toBe(23);
    expect(KEY_MAP.exit).toBe(412);
  });

  it('power tus kodu 1', () => {
    expect(KEY_MAP.power).toBe(1);
  });

  it('rakam tuslari dogru eslesmis', () => {
    expect(KEY_MAP['0']).toBe(2);
    expect(KEY_MAP['1']).toBe(3);
    expect(KEY_MAP['9']).toBe(11);
  });

  it('ses tuslari tanimli', () => {
    expect(KEY_MAP.volume_up).toBe(24);
    expect(KEY_MAP.volume_down).toBe(25);
    expect(KEY_MAP.mute).toBe(26);
  });
});

describe('channelToKeys', () => {
  it('tek haneli kanal', () => {
    expect(channelToKeys(5)).toEqual([7]);
  });

  it('cok haneli kanal', () => {
    expect(channelToKeys(72)).toEqual([9, 4]);
  });

  it('uc haneli kanal', () => {
    expect(channelToKeys(123)).toEqual([3, 4, 5]);
  });

  it('gecersiz karakter hata firlatir', () => {
    expect(() => channelToKeys('abc')).toThrow('Gecersiz rakam');
  });
});
