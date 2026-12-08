#!/usr/bin/env bash

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "================================="
echo "     Mort Media Hub Installer"
echo "================================="

if [ "$EUID" -eq 0 ]; then
    echo "Run this script as a normal user."
    exit 1
fi

echo "[1/5] Installing system dependencies"

sudo apt update
sudo apt install -y \
    git curl \
    python3 python3-venv python3-pip \
    chromium xdotool \
    pipewire pipewire-audio \
    pipewire-pulse wireplumber \
    pulseaudio-utils \
    x11vnc novnc websockify

echo "[2/5] Checking Node.js"

export NVM_DIR="$HOME/.nvm"

if [ -s "$NVM_DIR/nvm.sh" ]; then
    . "$NVM_DIR/nvm.sh"
fi

if ! command -v node >/dev/null; then
    echo "Install Node.js 24 LTS before continuing."
    exit 1
fi

echo "[3/5] Building Python backend"

cd "$ROOT/backend"

python3 -m venv .venv

.venv/bin/pip install -r requirements.txt

echo "[4/5] Building React frontend"

cd "$ROOT/frontend"

npm ci
npm run build

echo "[5/5] Preparing configuration"

mkdir -p "$HOME/.config/mort-media-hub"
chmod 700 "$HOME/.config/mort-media-hub"

CONFIG="$HOME/.config/mort-media-hub/config.env"

if [ ! -f "$CONFIG" ]; then
    (
        umask 077
        cp "$ROOT/.env.example" "$CONFIG"
    )
fi

echo "================================="
echo "Application build complete!"
echo "Configure credentials and systemd next."
echo "================================="
