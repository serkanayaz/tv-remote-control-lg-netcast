# LG Netcast TV Uzaktan Kumanda Uygulaması

> **LG Akıllı TV'ler için web tabanlı uzaktan kumanda uygulaması** — Netcast platformlu (2012–2014) LG televizyonlarınızı yerel ağınızdaki herhangi bir cihazdan (telefon, tablet, bilgisayar) kontrol edin. **ROAP (Remote Operation Access Protocol)** üzerine kurulu temiz bir REST API sunar.

🌐 [English](README.md) | **Türkçe**

[![Lisans: MIT](https://img.shields.io/badge/lisans-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-green.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/docker-hazır-2496ED.svg)](docker-compose.yml)
[![PR'lar Hoşgeldiniz](https://img.shields.io/badge/PR'lar-hoşgeldiniz-brightgreen.svg)](https://github.com/serkanayaz/tv-remote-control-lg-netcast/pulls)

## İçindekiler

- [Neden Bu Proje?](#neden-bu-proje)
- [Özellikler](#özellikler)
- [Uyumlu LG TV Modelleri](#uyumlu-lg-tv-modelleri)
- [Hızlı Başlangıç](#hızlı-başlangıç)
- [Docker](#docker)
- [REST API Referansı](#rest-api-referansı)
- [WebSocket Olayları](#websocket-olayları)
- [Desteklenen Uzaktan Kumanda Tuşları](#desteklenen-uzaktan-kumanda-tuşları)
- [Yeni Dil Ekleme](#yeni-dil-ekleme)
- [Mimari](#mimari)
- [Bilinen Kısıtlamalar](#bilinen-kısıtlamalar)
- [Geliştirme](#geliştirme)
- [İlgili Projeler ve Alternatifler](#i̇lgili-projeler-ve-alternatifler)
- [Lisans](#lisans)

## Neden Bu Proje?

LG, resmi **LG TV Remote** uygulamasını 2016'da marketten kaldırdı. Bu durum, Netcast platformlu (webOS öncesi) akıllı TV sahiplerini telefondan kumanda seçeneğinden mahrum bıraktı. TV kumandanız bozulduysa, kaybolduysa veya televizyonunuzu telefonunuzdan kontrol etmek istiyorsanız bu proje tam size göre.

Ticari uygulamaların aksine bu proje **açık kaynak** kodludur, tamamen **yerel ağınızda** çalışır, **bulut hesabı gerektirmez** ve sunduğu **REST API** sayesinde LG TV'nizi akıllı ev otomasyon sistemlerine entegre edebilirsiniz.

## Özellikler

- **LG TV tam uzaktan kumanda** — D-pad yön tuşları, OK/Geri/Ana Sayfa/Menü/Çıkış, sayı tuşları
- **Ses ve kanal kontrolü** — Basılı tutarak hızlı artırma/azaltma, sessiz modu, doğrudan kanal girişi
- **Kanal listesi tarayıcısı** — Kanalları görüntüleyin, arayın ve değiştirin; favorilere ekleyin
- **Medya oynatma kontrolleri** — Oynat, duraklat, durdur, geri/ileri sar, kayıt
- **Renkli tuşlar ve teletext** — Kırmızı, yeşil, sarı, mavi, altyazı, EPG (Elektronik Program Rehberi)
- **Anlık TV durumu** — Geçerli kanal ve ses seviyesi WebSocket ile canlı görüntülenir
- **Kapatma** — Onay diyaloguyla güvenli kapatma (Not: Netcast TV'ler uzaktan açılamaz)
- **Ayarlar paneli** — TV IP adresi ve eşleşme PIN'ini web arayüzünden yapılandırın
- **Çoklu dil desteği** — Türkçe ve İngilizce dahili; kolayca yeni dil eklenebilir
- **PWA (Progresif Web Uygulaması)** — Telefonunuzun ana ekranına kurarak uygulama gibi kullanın
- **Mobil öncelikli tasarım** — Koyu AMOLED teması, dokunmaya optimize kontroller, titreşim geri bildirimi
- **Docker desteği** — Tek bir `docker compose up` komutuyla çalıştırın
- **REST API** — LG TV'nizi programatik olarak kontrol edin, ev otomasyonu ve betiklerle entegre edin

## Uyumlu LG TV Modelleri

Bu uzaktan kumanda uygulaması, **Netcast** platformunu kullanan ve **8080 portunda ROAP API** sunan LG akıllı TV'lerle çalışır. Bunlar, LG'nin **webOS'a geçmeden önce** (2015) ürettiği akıllı TV'lerdir.

| Yıl | Uyumlu LG TV Serileri |
|------|-------------------------|
| 2012 | LG LM, LS, LW, PM serisi |
| 2013 | LG LA, LN, PH serisi |
| 2014 | LG LB, UB, EC, PB serisi |

**Test edildi:** LG 40UB800V-ZA (2014, 4K UHD, Netcast 4.5, yazılım 04.42.30)

> **LG webOS TV'lerle uyumlu değildir (2015 ve sonrası).** webOS farklı bir protokol kullanır (WebSocket üzerinden SSAP). webOS alternatifleri için [İlgili Projeler](#i̇lgili-projeler-ve-alternatifler) bölümüne bakın.

## Ekran Görüntüleri

### Mobil Görünüm (iPhone)

| Uzaktan Kumanda | Kanallar | Sayı Tuşları | Medya | Ayarlar |
|:-:|:-:|:-:|:-:|:-:|
| ![Uzaktan Kumanda](screenshots/mobile-remote.png) | ![Kanallar](screenshots/mobile-channels.png) | ![Sayı Tuşları](screenshots/mobile-numpad.png) | ![Medya](screenshots/mobile-media.png) | ![Ayarlar](screenshots/mobile-settings.png) |

### Masaüstü Görünüm

![Masaüstü Uzaktan Kumanda Arayüzü](screenshots/desktop-remote.png)

## Hızlı Başlangıç

### Gereksinimler

- [Node.js](https://nodejs.org/) 18 veya üzeri
- Bilgisayarınızla aynı yerel ağda bulunan bir LG Netcast akıllı TV

### Kurulum

```bash
git clone https://github.com/serkanayaz/tv-remote-control-lg-netcast.git
cd tv-remote-control-lg-netcast
npm install
```

### Yapılandırma

Örnek ortam dosyasını kopyalayın ve TV bilgilerinizi girin:

```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:

```env
# LG TV'nizin yerel IP adresi
# Bulmak için: TV Menüsü > Ağ > Ağ Durumu
# İpucu: IP'nin değişmemesi için modeminizden sabit IP ataması yapın
TV_IP=192.168.1.100

# İlk bağlantıda TV ekranında gösterilen ROAP eşleşme PIN'i
TV_PIN=

# Sunucu adresi ve port
HOST=0.0.0.0
PORT=3300
```

**Eşleşme PIN'ini bulma:** Servisi başlatın ve web arayüzünde "Bağlan" butonuna tıklayın (veya `POST /tv/connect` çağrısı yapın). LG TV'niz ekranda 6 haneli bir PIN gösterecektir. Bu PIN'i `.env` dosyasına girin ve servisi yeniden başlatın. PIN genellikle her oturumda aynı kalır.

### Çalıştırma

```bash
npm start
```

Tarayıcınızda `http://localhost:3300` adresini açın veya aynı ağdaki telefonunuzdan `http://<bilgisayar-ip>:3300` adresine girin.

## Docker

LG TV uzaktan kumanda uygulamasını Docker konteyneri olarak çalıştırın:

```bash
docker compose up -d --build
```

Web arayüzü `http://localhost:3300` adresinde erişilebilir olacaktır.

## REST API Referansı

TV kontrolü için tüm uç noktalar `/tv`, ayarlar için `/config` ön ekini kullanır.

### Bağlantı Uç Noktaları

| Metot | Uç Nokta | Açıklama |
|--------|----------|-------------|
| `GET` | `/tv/status` | LG TV'nin erişilebilirliğini ve ROAP oturum durumunu kontrol eder |
| `POST` | `/tv/connect` | ROAP el sıkışmasıyla TV'ye kimlik doğrulaması yapar |

### Uzaktan Kumanda Uç Noktaları

| Metot | Uç Nokta | Açıklama |
|--------|----------|-------------|
| `POST` | `/tv/key/:name` | Tek tuş basışı gönderir (örn. `ok`, `up`, `menu`) |
| `POST` | `/tv/keys` | Gecikmeli çoklu tuş gönderir. Gövde: `{ "keys": ["up", "ok"], "delay": 300 }` |
| `GET` | `/tv/keys` | Kullanılabilir tüm tuş adlarını ve ROAP kodlarını listeler |

### Kanal Kontrol Uç Noktaları

| Metot | Uç Nokta | Açıklama |
|--------|----------|-------------|
| `GET` | `/tv/channel` | Geçerli kanal bilgisini getirir |
| `GET` | `/tv/channels` | TV'den tam kanal listesini çeker |
| `POST` | `/tv/channel/:number` | Belirtilen kanal numarasına geçer |

### Ses Kontrol Uç Noktaları

| Metot | Uç Nokta | Açıklama |
|--------|----------|-------------|
| `GET` | `/tv/volume` | Geçerli ses seviyesini ve sessiz durumunu getirir |
| `POST` | `/tv/volume/up?steps=1` | Ses seviyesini artırır (isteğe bağlı `steps` parametresi) |
| `POST` | `/tv/volume/down?steps=1` | Ses seviyesini azaltır (isteğe bağlı `steps` parametresi) |
| `POST` | `/tv/mute` | Sessiz modunu açar/kapatır |

### Güç Uç Noktası

| Metot | Uç Nokta | Açıklama |
|--------|----------|-------------|
| `POST` | `/tv/power` | LG TV'yi kapatır (ROAP ile uzaktan açılamaz) |

### Yapılandırma Uç Noktaları

| Metot | Uç Nokta | Açıklama |
|--------|----------|-------------|
| `GET` | `/config` | Geçerli yapılandırma değerlerini getirir |
| `GET` | `/config/:key` | Belirli bir yapılandırma değerini getirir |
| `PUT` | `/config` | Yapılandırmayı günceller (gövde: `{ "TV_IP": "...", "TV_PIN": "..." }`) |
| `PUT` | `/config/:key` | Belirli bir yapılandırma değerini günceller (gövde: `{ "value": "..." }`) |

## WebSocket Olayları

Anlık TV durum güncellemeleri için `ws://<adres>:<port>/ws` adresine bağlanın:

```json
{ "event": "channel", "data": { "major": "24", "chname": "CNN" } }
{ "event": "volume", "data": { "level": "15", "mute": "false" } }
{ "event": "key", "data": { "name": "ok", "code": 20 } }
{ "event": "power", "data": {} }
```

## Desteklenen Uzaktan Kumanda Tuşları

<details>
<summary>Desteklenen tüm uzaktan kumanda tuşlarının listesini görüntülemek için tıklayın</summary>

| Kategori | Tuşlar |
|----------|------|
| Yön tuşları | `up`, `down`, `left`, `right`, `ok`, `back`, `exit`, `home`, `menu`, `quick_menu` |
| Kanal | `channel_up`, `channel_down`, `prev_channel`, `fav_channel`, `program_list`, `epg`, `live` |
| Sayılar | `0`–`9`, `dash` |
| Ses | `volume_up`, `volume_down`, `mute`, `av_mode`, `audio_desc` |
| Medya | `play`, `pause`, `stop`, `ff`, `rew`, `skip_ff`, `skip_rew`, `rec`, `rec_list` |
| Renkli tuşlar | `red`, `green`, `yellow`, `blue` |
| Teletext | `text`, `text_option`, `subtitle`, `mark` |
| Giriş kaynağı | `ext_input`, `netcast`, `apps`, `simplink` |
| Görüntü | `aspect`, `3d`, `3d_lr`, `energy_save`, `pip`, `pip_ch_up`, `pip_ch_down`, `switch_video` |
| Sistem | `power`, `info`, `reserve` |

</details>

## Yeni Dil Ekleme

Web arayüzü, JSON çeviri dosyalarına dayalı hafif bir çoklu dil sistemi kullanır:

1. `public/lang/` klasöründe yeni bir JSON dosyası oluşturun (örn. `de.json`), şablon olarak `en.json` kullanın
2. `public/index.html` dosyasındaki `<select>` elemanına yeni dil seçeneğini ekleyin
3. Çoklu dil sistemi otomatik olarak yeni dili algılar — kod değişikliği gerekmez

## Mimari

```
Tarayıcı/Telefon ──HTTP/WS──▶ Express Sunucu ──ROAP/HTTP──▶ LG Netcast TV (port 8080)
                                (port 3300)
```

1. **Express sunucu**, ROAP XML komutlarını temiz bir JSON REST API olarak sunar
2. **Web arayüzü**, bu API üzerinden tuş basışları gönderir ve sorgu yapar
3. **WebSocket**, anlık olayları (kanal değişikliği, ses değişikliği) bağlı tüm istemcilere yayınlar
4. **ROAP istemcisi**, kimlik doğrulama, oturum yönetimi ve otomatik yeniden bağlanma işlemlerini üstlenir

## Bilinen Kısıtlamalar

- **Uzaktan açma yok** — LG Netcast TV'ler Wake-on-LAN veya ROAP ile uzaktan açılmayı desteklemez
- **Ekran görüntüsü yok** — ROAP protokolü ekran yansıtma veya ekran görüntüsü alma özelliği sunmaz
- **Uygulama yükleme yok** — Netcast uygulama ekosistemi kapalıdır; özel uygulamalar yüklenemez
- **Oturum zaman aşımı** — Uzun süre işlem yapılmazsa TV ROAP oturumunu düşürebilir; istemci otomatik olarak yeniden bağlanır
- **Aynı ağ gerekli** — Kontrol eden cihaz, LG TV ile aynı yerel ağda (Wi-Fi veya Ethernet) olmalıdır

## Geliştirme

```bash
npm run dev         # Otomatik yenileme ile başlat (Node.js --watch)
npm test            # Tüm testleri çalıştır (Vitest)
npm run test:watch  # Testleri izleme modunda çalıştır
```

## İlgili Projeler ve Alternatifler

| Proje | Platform | Protokol |
|---------|----------|----------|
| **Bu proje** | LG Netcast (2012–2014) | HTTP üzerinden ROAP |
| [LGwebOSRemote](https://github.com/klattimer/LGwebOSRemote) | LG webOS (2015+) | WebSocket üzerinden SSAP |
| [homebridge-lg-netcast](https://github.com/nicholasrobinson/homebridge-lg-netcast) | Homebridge ile LG Netcast | ROAP |
| [Samsung TV Remote](https://github.com/nicbarker/samsung-tv-remote) | Samsung Akıllı TV'ler | Samsung protokolü |

## Lisans

[MIT](LICENSE) — kişisel ve ticari kullanım serbesttir.
