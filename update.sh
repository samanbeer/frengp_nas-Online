#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_NAME="nas-website"
BRANCH="main"

cd "$APP_DIR"

echo "==> Stahuji aktualizace z GitHubu (origin/$BRANCH)..."
git pull --ff-only origin "$BRANCH"

echo "==> Instaluji zavislosti (npm install)..."
npm install --include=dev

echo "==> Sestavuji produkcni frontend (npm run build)..."
npm run build

echo "==> Restartuji sluzbu $SERVICE_NAME..."
sudo systemctl restart "$SERVICE_NAME"

echo "==> Stav sluzby $SERVICE_NAME:"
sudo systemctl --no-pager --lines=5 status "$SERVICE_NAME"
echo "Hotovo! Aplikace byla uspesne aktualizovana."
