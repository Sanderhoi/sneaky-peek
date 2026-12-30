#!/bin/bash
# Bouwt SneakyPeek-pc-<versie>.exe. Gebruik: maak.sh <uitvoermap> [map van de tv-app]
set -e; cd "$(dirname "$0")"; V=$(node -p "require('./package.json').version"); OUT=$(realpath "$1"); ./build.sh "${2:-../app}"
convert icon.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico
rm -rf dist; npx electron-builder --win dir --x64 ${EDIST:+-c.electronDist=$EDIST} | grep -vi "warn" | tail -4
rm -f dist/win-unpacked/resources/{default_app.asar,app-update.yml}
node mpv-icoon.js dist/win-unpacked/resources/mpv/mpv.exe icon.ico SneakyPeek # zo heet de speler in de volumemixer van Windows
makensis -V2 -DVERSION=$V -DSRC="$PWD/dist/win-unpacked" -DOUT="$OUT/SneakyPeek-pc-$V.exe" installer.nsi
ls -la "$OUT/SneakyPeek-pc-$V.exe"
