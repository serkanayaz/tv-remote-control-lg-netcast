# TV Remote Control For LG Netcast

🌐 **English** | [Türkçe](README.tr.md)

> **Web-based remote control for LG Smart TVs** running the Netcast platform (2012–2014 models). Control your LG TV from any device on your local network — phone, tablet, or desktop browser — using a clean REST API built on the **ROAP (Remote Operation Access Protocol)**.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-green.svg)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED.svg)](docker-compose.yml)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/serkanayaz/tv-remote-control-lg-netcast/pulls)

## Table of Contents

- [Why This Project?](#why-this-project)
- [Features](#features)
- [Compatible LG TV Models](#compatible-lg-tv-models)
- [Quick Start](#quick-start)
- [Docker](#docker)
- [REST API Reference](#rest-api-reference)
- [WebSocket Events](#websocket-events)
- [Available Remote Control Keys](#available-remote-control-keys)
- [Adding a New Language](#adding-a-new-language)
- [Architecture](#architecture)
- [Known Limitations](#known-limitations)
- [Development](#development)
- [Related Projects & Alternatives](#related-projects--alternatives)
- [License](#license)

## Why This Project?

LG discontinued the official **LG TV Remote** app in 2016, leaving owners of Netcast-era Smart TVs (pre-webOS) without a smartphone remote control option. If your LG TV remote is broken, lost, or you simply want to control your TV from your phone, this project fills that gap.

Unlike proprietary apps, this is **open source**, runs entirely on your local network, requires **no cloud account**, and exposes a **REST API** so you can integrate your LG TV into home automation workflows.

## Features

- **Full remote control for LG TV** — D-pad navigation, OK/Back/Home/Menu/Exit, number pad
- **Volume & channel control** — Up/down with long-press repeat, mute toggle, direct channel input
- **Channel list browser** — Browse, search, and switch channels; mark favorites (stored locally)
- **Media playback controls** — Play, pause, stop, rewind, fast-forward, record
- **Color buttons & teletext** — Red, green, yellow, blue, subtitle, EPG
- **Real-time TV status** — Current channel and volume displayed via WebSocket
- **Power off** — With confirmation dialog (note: Netcast TVs cannot be turned on remotely)
- **Settings panel** — Configure TV IP and pairing PIN from the web UI
- **Multi-language support** — Turkish and English built-in; easily extensible to other languages
- **PWA (Progressive Web App)** — Install on your phone's home screen for an app-like experience
- **Mobile-first responsive design** — Dark AMOLED theme, touch-optimized controls, haptic feedback
- **Docker support** — Deploy with a single `docker compose up` command
- **REST API** — Programmatically control your LG TV for home automation and scripting

## Compatible LG TV Models

This remote control works with LG Smart TVs that use the **Netcast** platform and expose the **ROAP API** on port 8080. These are LG Smart TVs manufactured **before webOS** (which started in 2015).

| Year | Compatible LG TV Series |
|------|-------------------------|
| 2012 | LG LM, LS, LW, PM series |
| 2013 | LG LA, LN, PH series |
| 2014 | LG LB, UB, EC, PB series |

**Tested on:** LG 40UB800V-ZA (2014, 4K UHD, Netcast 4.5, firmware 04.42.30)

> **Not compatible with LG webOS TVs (2015 and later).** webOS uses a different protocol (SSAP over WebSocket). See the [Related Projects](#related-projects--alternatives) section for webOS alternatives.

## Screenshots

### Mobile View (iPhone)

| Remote Control | Channels | Numpad | Media | Settings |
|:-:|:-:|:-:|:-:|:-:|
| ![Remote](screenshots/mobile-remote.png) | ![Channels](screenshots/mobile-channels.png) | ![Numpad](screenshots/mobile-numpad.png) | ![Media](screenshots/mobile-media.png) | ![Settings](screenshots/mobile-settings.png) |

### Desktop View

![Desktop Remote Control](screenshots/desktop-remote.png)

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- An LG Netcast Smart TV on the same local network as your computer

### Installation

```bash
git clone https://github.com/serkanayaz/tv-remote-control-lg-netcast.git
cd tv-remote-control-lg-netcast
npm install
```

### Configuration

Copy the example environment file and edit it with your TV's details:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Your LG TV's local IP address
# Find it in: TV Menu > Network > Network Status
# Tip: Assign a static IP in your router to prevent it from changing
TV_IP=192.168.1.100

# ROAP pairing PIN displayed on your TV screen during first connection
TV_PIN=

# Server host and port
HOST=0.0.0.0
PORT=3300
```

**How to find the pairing PIN:** Start the service and click "Connect" in the web UI (or call `POST /tv/connect`). Your LG TV will display a 6-digit PIN on screen. Enter that PIN in your `.env` file and restart. The PIN typically remains the same across sessions.

### Run

```bash
npm start
```

Open `http://localhost:3300` in your browser, or `http://<your-pc-ip>:3300` from your phone on the same network.

## Docker

Run the LG TV remote control as a Docker container:

```bash
docker compose up -d --build
```

The web interface will be available at `http://localhost:3300`.

## REST API Reference

All endpoints are prefixed with `/tv` for TV control and `/config` for settings.

### Connection Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tv/status` | Check if the LG TV is reachable and ROAP session status |
| `POST` | `/tv/connect` | Authenticate with the TV via ROAP handshake |

### Remote Control Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/tv/key/:name` | Send a single key press (e.g., `ok`, `up`, `menu`) |
| `POST` | `/tv/keys` | Send multiple keys with delay. Body: `{ "keys": ["up", "ok"], "delay": 300 }` |
| `GET` | `/tv/keys` | List all available key names and their ROAP codes |

### Channel Control Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tv/channel` | Get current channel info |
| `GET` | `/tv/channels` | Get full channel list from the TV |
| `POST` | `/tv/channel/:number` | Switch to a specific channel by number |

### Volume Control Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tv/volume` | Get current volume level and mute status |
| `POST` | `/tv/volume/up?steps=1` | Increase volume (optional `steps` parameter) |
| `POST` | `/tv/volume/down?steps=1` | Decrease volume (optional `steps` parameter) |
| `POST` | `/tv/mute` | Toggle mute on/off |

### Power Endpoint

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/tv/power` | Turn off the LG TV (cannot be turned on remotely via ROAP) |

### Configuration Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/config` | Get current configuration values |
| `GET` | `/config/:key` | Get a specific config value |
| `PUT` | `/config` | Update configuration (body: `{ "TV_IP": "...", "TV_PIN": "..." }`) |
| `PUT` | `/config/:key` | Update a specific config value (body: `{ "value": "..." }`) |

## WebSocket Events

Connect to `ws://<host>:<port>/ws` for real-time TV status updates:

```json
{ "event": "channel", "data": { "major": "24", "chname": "CNN" } }
{ "event": "volume", "data": { "level": "15", "mute": "false" } }
{ "event": "key", "data": { "name": "ok", "code": 20 } }
{ "event": "power", "data": {} }
```

## Available Remote Control Keys

<details>
<summary>Click to expand the full list of supported remote control keys</summary>

| Category | Keys |
|----------|------|
| Navigation | `up`, `down`, `left`, `right`, `ok`, `back`, `exit`, `home`, `menu`, `quick_menu` |
| Channel | `channel_up`, `channel_down`, `prev_channel`, `fav_channel`, `program_list`, `epg`, `live` |
| Numbers | `0`–`9`, `dash` |
| Volume | `volume_up`, `volume_down`, `mute`, `av_mode`, `audio_desc` |
| Media | `play`, `pause`, `stop`, `ff`, `rew`, `skip_ff`, `skip_rew`, `rec`, `rec_list` |
| Color | `red`, `green`, `yellow`, `blue` |
| Teletext | `text`, `text_option`, `subtitle`, `mark` |
| Input | `ext_input`, `netcast`, `apps`, `simplink` |
| Picture | `aspect`, `3d`, `3d_lr`, `energy_save`, `pip`, `pip_ch_up`, `pip_ch_down`, `switch_video` |
| System | `power`, `info`, `reserve` |

</details>

## Adding a New Language

The web UI uses a lightweight i18n system based on JSON translation files:

1. Create a JSON file in `public/lang/` (e.g., `de.json`) using `en.json` as a template
2. Add the language option to the `<select>` element in `public/index.html`
3. The i18n system picks it up automatically — no code changes needed

## Architecture

```
Browser/Phone ──HTTP/WS──▶ Express Server ──ROAP/HTTP──▶ LG Netcast TV (port 8080)
                           (port 3300)
```

1. The **Express server** wraps ROAP XML commands as a clean JSON REST API
2. The **web UI** sends key presses and queries through this API
3. **WebSocket** broadcasts real-time events (channel change, volume change) to all connected clients
4. The **ROAP client** handles authentication, session management, and automatic reconnection

## Known Limitations

- **No remote power on** — LG Netcast TVs do not support Wake-on-LAN or remote power on via ROAP
- **No screen capture** — The ROAP protocol does not provide screen mirroring or screenshot capability
- **No app installation** — The Netcast app ecosystem is closed; custom apps cannot be sideloaded
- **Session timeout** — The TV may drop the ROAP session after inactivity; the client reconnects automatically
- **Same network required** — The controlling device must be on the same local network (Wi-Fi or Ethernet) as the LG TV

## Development

```bash
npm run dev         # Start with auto-reload (Node.js --watch)
npm test            # Run all tests (Vitest)
npm run test:watch  # Run tests in watch mode
```

## Related Projects & Alternatives

| Project | Platform | Protocol |
|---------|----------|----------|
| **This project** | LG Netcast (2012–2014) | ROAP over HTTP |
| [LGwebOSRemote](https://github.com/klattimer/LGwebOSRemote) | LG webOS (2015+) | SSAP over WebSocket |
| [homebridge-lg-netcast](https://github.com/nicholasrobinson/homebridge-lg-netcast) | LG Netcast via Homebridge | ROAP |
| [Samsung TV Remote](https://github.com/nicbarker/samsung-tv-remote) | Samsung Smart TVs | Samsung protocol |

## License

[MIT](LICENSE) — free for personal and commercial use.
