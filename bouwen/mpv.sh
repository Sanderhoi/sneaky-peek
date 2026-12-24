#!/bin/bash
# Haalt de videospeler mpv op voor de pc-versie en controleert of het precies het bedoelde bestand is.
set -e; cd "$(dirname "$0")/../pc/mpv"
URL=https://downloads.sourceforge.net/project/mpv-player-windows/64bit/mpv-x86_64-20261108-git-55d3feb45c.7z
SHA=465faafbf90527421ccc304870f02e59f3f47d3361a6f526ef95f40f8f2c2459
T=$(mktemp -d); curl -fsSL --retry 5 --retry-all-errors --max-time 300 -o "$T/mpv.7z" "$URL"
echo "$SHA  $T/mpv.7z" | sha256sum -c --quiet
7z e -y -o. "$T/mpv.7z" mpv.exe > /dev/null; rm -rf "$T"
