#!/usr/bin/env bash
# Descarga y compila el motor ae-motion v2.27.2 (licencia MIT) en app/vendor/ae-motion-mcp.
# Requisitos: git y Node >= 22.18.
set -euo pipefail
VERSION="v2.27.2"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
git clone --depth 1 --branch "$VERSION" https://github.com/dha-aa/ae-motion "$TMP/ae-motion"
cd "$TMP/ae-motion"
npm ci || npm install
npm run build
DEST="$ROOT/app/vendor/ae-motion-mcp"
rm -rf "$DEST" && mkdir -p "$DEST"
cp -R dist panel package.json README.md LICENSE "$DEST/"
echo "ae-motion $VERSION instalado en $DEST"
