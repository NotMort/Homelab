# Mort Media Hub

A self-hosted entertainment center that turns a Linux
machine into a browser-controlled media player.

Built for my personal Proxmox homelab.

## Features

- YouTube playback on a physical TV
- Jellyfin integration
- Persistent browser login and subscriptions
- Remote video URL launching
- Playback and navigation controls
- HDMI volume and mute controls
- Responsive mobile-friendly dashboard
- Full remote desktop through noVNC
- Password-protected web interface
- Automatic startup with systemd
- Homepage dashboard integration

## Screenshots

![Dashboard](docs/screenshots/dashboard.png)

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| TypeScript | Frontend logic |
| Vite | Build tooling |
| FastAPI | REST API |
| Python | System integration |
| Chromium | Media playback |
| Xdotool | Desktop automation |
| PipeWire | Audio management |
| noVNC | Browser-based remote desktop |
| Systemd | Service management |
| Debian | Operating system |
| Proxmox | Virtualization |

## Architecture

```mermaid
flowchart TD
    PC[Desktop Browser] --> API
    PHONE[Mobile Browser] --> API
    HOME[Homepage Dashboard] --> API

    subgraph VM[Debian Virtual Machine]
        API[React and FastAPI]
        API --> XDO[Xdotool]
        API --> AUDIO[PipeWire]
        XDO --> CHROME[Chromium]
        CHROME --> GPU[NVIDIA GPU]
        AUDIO --> GPU
        VNC[noVNC] --> CHROME
    end

    CHROME --> YT[YouTube]
    CHROME --> JF[Jellyfin Server]
    GPU -->|HDMI| TV[Television]
```

## Hardware

The original deployment uses:

- Proxmox VE
- Debian 13 with XFCE
- 4 virtual CPU cores
- 8 GB RAM
- 40 GB virtual disk
- NVIDIA GeForce GT 730
- PCIe GPU passthrough
- Physical HDMI connection to a television

## Installation

A working Linux graphical desktop, Node.js 24,
and Python are required.

```bash
git clone https://github.com/NotMort/Homelab.git
cd Homelab/mort-media-hub
./scripts/install.sh
```

The installer builds the application. Desktop setup,
GPU passthrough, local addresses, authentication and
systemd configuration must be configured separately.

## Development

Start the backend:

```bash
cd backend
source .venv/bin/activate
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Start the frontend in another terminal:

```bash
cd frontend
npm install
npm run dev
```

## Production

Build the frontend:

```bash
cd frontend
npm run build
```

The production FastAPI entry point serves the
compiled React application.

Systemd service templates are available in
infrastructure/systemd/.

## Security

This project is intended for trusted local networks.

The initial deployment uses HTTP Basic authentication.
HTTPS or an encrypted private network is recommended.

Never expose the dashboard or noVNC directly to
the public internet.

Credentials and browser profiles must not be committed.

## Limitations

- Playback controls depend on desktop focus.
- Some shortcuts differ between streaming services.
- Opening a URL does not guarantee autoplay.
- GPU decoding depends on hardware capabilities.
- Local IP addresses and desktop paths currently
  require manual configuration.

## Roadmap

- [x] YouTube integration
- [x] Jellyfin integration
- [x] GPU passthrough
- [x] Web-based remote control
- [x] Volume and mute controls
- [x] Automatic startup
- [x] Mobile-friendly dashboard
- [x] Homepage integration
- [ ] Configurable network addresses
- [ ] Complete automated deployment
- [x] HTTPS support via Tailscale
- [ ] Currently playing information
- [ ] Integrated YouTube search
- [ ] Automatic video fullscreen
- [x] Progressive Web App
- [ ] HDMI-CEC television control

## Author

Martin Gruber (NotMort)

A personal homelab project combining full-stack
development, Linux automation, virtualization
and DevOps.

## Progressive Web App

Mort Media Hub can be installed as a standalone
mobile application without an app store.

### Features

- Custom home screen icon
- Standalone application window
- Mobile-friendly TV controls
- Automatic frontend updates
- Private HTTPS access through Tailscale
- Remote access over Wi-Fi and mobile data

### HTTPS Setup

Install Tailscale on the Media Hub machine and
authenticate it with your private tailnet.

Run:

    sudo tailscale serve --bg http://127.0.0.1:8080

Use the generated HTTPS address to access the dashboard.

### Phone Installation

1. Install Tailscale on your phone.
2. Connect to your private tailnet.
3. Open the Media Hub HTTPS address in Chrome.
4. Authenticate with your dashboard credentials.
5. Select Install app or Add to home screen.
6. Launch Media Hub from your home screen.

An active server connection is required to control
the television.

Do not expose the HTTP dashboard or noVNC directly
to the public internet.

## Smart Remote

Introduced in v0.3.0, Smart Remote transforms the
Media Hub dashboard into a mobile TV remote.

### Mouse Controls

- Swipe with one finger to move the physical cursor.
- Tap the touchpad to perform a left mouse click.
- Press Confirm to select an item.
- Swipe with two fingers to scroll.
- Adjust mouse sensitivity in Settings.
- Access right-click functionality in Settings.

### Remote Keyboard

1. Select a text field on the television.
2. Open the keyboard panel on your phone.
3. Enter text using your phone keyboard.
4. Press Send text.
5. Press Enter to submit.

### Mobile Interface

- Compact dark theme
- Dedicated YouTube and Jellyfin launch buttons
- Large interactive touchpad
- Playback and fullscreen controls
- Volume and mute controls
- Advanced settings menu
- Persistent mouse sensitivity preference

### Remote Control API

All endpoints require dashboard authentication.

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /api/remote/move | Move cursor |
| POST | /api/remote/click | Mouse click |
| POST | /api/remote/scroll | Scroll |
| POST | /api/remote/type | Type text |
| POST | /api/remote/key | Press keyboard key |

Mouse movement requests are throttled and combined
on the frontend to reduce server load.

### Known Limitations

- Xdotool requires an active X11 graphical session.
- Some Unicode characters may not be supported.
- Playback shortcuts depend on application focus.
- Mouse movement currently uses HTTP rather than WebSockets.
- An active server connection is required.

