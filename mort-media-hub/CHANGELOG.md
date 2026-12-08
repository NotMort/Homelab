# Changelog

## v0.3.0 - 2026-12-08

### Added

- Interactive touchpad for physical TV cursor control
- Tap-to-click gesture
- Dedicated mouse confirmation button
- Two-finger scrolling
- Remote keyboard input
- Adjustable mouse sensitivity
- Right-click support
- Dedicated settings menu
- Mouse and keyboard REST API endpoints

### Improved

- Complete mobile dashboard redesign
- Compact dark interface
- Touch-friendly playback controls
- Throttled and sequential mouse movement requests
- Automatic connection status refresh
- Mobile keyboard integration

### Security

- Authentication required for remote control endpoints
- Validated mouse movement and keyboard inputs
- Restricted keyboard commands
- Private remote access through Tailscale

### Verified

- All 19 functional tests passed
- Physical HDMI display and audio
- YouTube and Jellyfin integration
- PWA updates
- Remote access through Tailscale
- Unauthorized API requests blocked

## v0.2.0 - 2026-12-08

### Added

- Progressive Web App support
- Installable Android application
- Custom application icons
- Standalone mobile display mode
- Web app manifest
- Service worker integration
- Tailscale HTTPS access
- Remote control over mobile data

### Improved

- Mobile accessibility
- Private remote access
- PWA static asset authentication handling
- Application asset caching

### Verified

- YouTube and Jellyfin controls
- Playback and volume controls
- Remote desktop access
- Mobile data connectivity
- Dashboard password protection

## v0.1.0

### Initial release

- React and TypeScript dashboard
- Python FastAPI backend
- Proxmox GPU passthrough
- Physical HDMI video and audio output
- YouTube integration
- Jellyfin integration
- PipeWire audio control
- Xdotool desktop automation
- noVNC remote desktop
- Systemd automatic startup
- Homepage integration
