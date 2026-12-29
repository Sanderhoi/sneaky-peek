#!/bin/bash
# Bouwt SneakyPeek-android.apk. Gebruik: maak.sh <uitvoermap>. Eigen sleutel: SNEAKY_KEY (bestand) en SNEAKY_KEY_PASS.
set -e; mkdir -p "$1"; OUT=$(realpath "$1"); cd "$(dirname "$0")"; ./build.sh
${GRADLE:-gradle} --no-daemon -q :app:assembleRelease
cp app/build/outputs/apk/release/app-release.apk "$OUT/SneakyPeek-android.apk"; ls -la "$OUT/SneakyPeek-android.apk"
