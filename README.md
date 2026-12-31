# TV Remote Control For LG Netcast

A web-based remote control for LG Smart TVs running the **Netcast** platform (2012–2014 models, pre-webOS). Control your TV from any device on your local network — phone, tablet, or desktop browser.

Built on the **ROAP (Remote Operation Access Protocol)** that Netcast TVs expose over HTTP on port 8080.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)

## Features

- **Full remote control** — D-pad navigation, OK/Back/Home/Menu/Exit, number pad
- **Volume & channel** — Up/down with long-press repeat, mute toggle, direct channel input
- **Channel list** — Browse, search, and switch channels; mark favorites (stored locally)
- **Media controls** — Play, pause, stop, rewind, fast-forward, record
- **Color buttons & teletext** — Red, green, yellow, blue, subtitle, EPG
- **Real-time status** — Current channel and volume displayed via WebSocket
- **Power off** — With confirmation dialog (note: TV cannot be turned on remotely)
- **Settings** — Configure TV IP and PIN from the UI
- **Multi-language** — Turkish and English; easily extensible
- **PWA support** — Install as an app on your phone
- **Mobile-first design** — Dark AMOLED theme, touch-optimized, haptic feedback
- **Docker support** — Run in a container with one command

## Compatible TV Models

This application works with LG TVs that use the **Netcast** platform and expose the ROAP API. Known compatible series:

| Year | Series Examples |
|------|----------------|
| 2012 | LM, LS, LW, PM |
| 2013 | LA, LN, PH |
| 2014 | LB, UB, EC, PB |

Tested on: **LG 40UB800V-ZA** (2014, 4K, Netcast 4.5, firmware 04.42.30)

> **Note:** This does **not** work with LG webOS TVs (2015+). Those use a different protocol (SSAP/WebSocket). Check [LGwebOSRemote](https://github.com/klattimer/LGwebOSRemote) for webOS TVs.

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- An LG Netcast TV on the same local network

### Installation

```bash
git clone https://github.com/AYSerkan/tv-remote-control-lg-netcast.git
cd tv-remote-control-lg-netcast
npm install
```

### Configuration

Copy the example environment file and edit it:

```bash
cp .env.example .env
```

Edit `.env` with your TV's details:

```env
# Your TV's local IP address (find it in TV Menu > Network > Network Status)
TV_IP=192.168.1.100

# ROAP pairing PIN (displayed on TV screen during first connection)
TV_PIN=

# Server settings
HOST=0.0.0.0
PORT=3300
```

**Finding the PIN:** When you start the service and click "Connect" in the UI (or call `POST /tv/connect`), your TV will display a pairing PIN on screen. Enter that PIN in your `.env` file and restart the service. The PIN typically stays the same across sessions.

### Run

```bash
npm start
```

Open `http://localhost:3300` in your browser, or `http://<your-pc-ip>:3300` from your phone.

### Docker

```bash
docker compose up -d --build
```

## Screenshots

| Remote | Channels | Numpad | Media |
|--------|----------|--------|-------|
| D-pad, navigation, volume/channel controls | Browse & search channels, favorites | Number keys, direct channel input | Playback controls, teletext, EPG |

## API Reference

### Connection

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tv/status` | Check if TV is reachable and session status |
| `POST` | `/tv/connect` | Authenticate with the TV (ROAP handshake) |

### Control

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/tv/key/:name` | Send a single key press (e.g., `ok`, `up`, `menu`) |
| `POST` | `/tv/keys` | Send multiple keys with delay. Body: `{ "keys": ["up", "ok"], "delay": 300 }` |
| `GET` | `/tv/keys` | List all available key names and their ROAP codes |

### Channel

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tv/channel` | Get current channel info |
| `GET` | `/tv/channels` | Get full channel list |
| `POST` | `/tv/channel/:number` | Switch to channel by number |

### Volume

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tv/volume` | Get current volume level and mute status |
| `POST` | `/tv/volume/up?steps=1` | Increase volume |
| `POST` | `/tv/volume/down?steps=1` | Decrease volume |
| `POST` | `/tv/mute` | Toggle mute |

### Power

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/tv/power` | Turn off the TV (cannot be turned on remotely) |

### Configuration

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/config` | Get current configuration |
| `GET` | `/config/:key` | Get a specific config value |
| `PUT` | `/config` | Update configuration (body: `{ "TV_IP": "...", "TV_PIN": "..." }`) |
| `PUT` | `/config/:key` | Update a specific config value (body: `{ "value": "..." }`) |

### WebSocket

Connect to `ws://<host>:<port>/ws` for real-time events:

```json
{ "event": "channel", "data": { "major": "24", "chname": "CNN" } }
{ "event": "volume", "data": { "level": "15", "mute": "false" } }
{ "event": "key", "data": { "name": "ok", "code": 20 } }
{ "event": "power", "data": {} }
```

## Available Keys

<details>
<summary>Click to expand full key list</summary>

| Category | Keys |
|----------|------|
| Navigation | `up`, `down`, `left`, `right`, `ok`, `back`, `exit`, `home`, `menu`, `quick_menu` |
| Channel | `channel_up`, `channel_down`, `prev_channel`, `fav_channel`, `program_list`, `epg`, `live` |
| Numbers | `0`–`9`, `dash` |
| Volume | `volume_up`, `volume_down`, `mute`, `av_mode`, `audio_desc` |
| Media | `play`, `pause`, `stop`, `ff`, `rew`, `skip_ff`, `skip_rew`, `rec`, `rec_list` |
| Color | `red`, `green`, `yellow`, `blue` |
| Text | `text`, `text_option`, `subtitle`, `mark` |
| Input | `ext_input`, `netcast`, `apps`, `simplink` |
| Picture | `aspect`, `3d`, `3d_lr`, `energy_save`, `pip`, `pip_ch_up`, `pip_ch_down`, `switch_video` |
| System | `power`, `info`, `reserve` |

</details>

## Adding a New Language

1. Create a JSON file in `public/lang/` (e.g., `de.json`) using `en.json` as a template
2. Add the language option to the `<select>` in `public/index.html`
3. That's it — the i18n system picks it up automatically

## How It Works

```
Browser/Phone ──HTTP/WS──▶ Express Server ──ROAP/HTTP──▶ LG TV (port 8080)
                           (port 3300)
```

1. The Express server wraps ROAP XML commands as a clean REST API
2. The browser sends key presses and queries through this API
3. WebSocket broadcasts events (channel change, volume change) to all connected clients
4. The ROAP client handles authentication, session management, and automatic reconnection

## Limitations

- **No power on**: Netcast TVs do not support Wake-on-LAN or remote power on
- **No screenshot capture**: ROAP does not provide screen capture
- **No app installation**: Netcast's app ecosystem is closed
- **Session timeout**: The TV may drop the ROAP session after inactivity; the client reconnects automatically
- **Single network**: The controlling device must be on the same local network as the TV

## Development

```bash
npm run dev       # Start with auto-reload (--watch)
npm test          # Run tests
npm run test:watch  # Run tests in watch mode
```

## License

[MIT](LICENSE)
