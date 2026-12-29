#!/bin/bash
# Maakt een GitHub-release voor de versie in app/config.xml, als die er nog niet is.
# Nodig: releases/<versie>.md met wat er nieuw is.
set -e; cd "$(dirname "$0")/.."
V=$(sed -nE 's/.*<widget[^>]* version="([^"]+)".*/\1/p' app/config.xml)
[ -n "$V" ] || { echo "Geen versie gevonden in app/config.xml"; exit 1; }
[ "$V" = "$(node -p "require('./pc/package.json').version")" ] || { echo "app/config.xml en pc/package.json hebben niet dezelfde versie"; exit 1; }
[ -f "releases/$V.md" ] || { echo "releases/$V.md ontbreekt"; exit 1; }
O=$(mktemp -d)

# De eerste versie stond nog als bestand in de repo; die bestanden zijn precies de oorspronkelijke.
OUD=e686467624eb5e7c397a87d4bc4bf8c12cce2c26
if ! gh release view v2.0.2 > /dev/null 2>&1; then
  mkdir "$O/oud"; for f in SneakyPeek.wgt SneakyPeek.zip; do git show "$OUD:download/$f" > "$O/oud/$f"; done
  gh release create v2.0.2 "$O"/oud/* --target "$OUD" --title "Sneaky Peek 2.0.2" --notes-file releases/2.0.2.md --latest=false
fi

# Bestaat de release al, dan alleen verder als er bij het starten om vervangen is gevraagd.
ER=; if gh release view "v$V" > /dev/null 2>&1; then ER=1; [ "$VERVANG" = true ] || { echo "Release v$V bestaat al"; exit 0; }; fi
bouwen/tv.sh "$O/nieuw"
bouwen/mpv.sh; (cd pc && npm ci --no-audit --no-fund && ./maak.sh "$O/nieuw"); mv "$O/nieuw/SneakyPeek-pc-$V.exe" "$O/nieuw/SneakyPeek-pc.exe"
# De Android TV-app is vooraf gebouwd, want de sleutel staat niet op GitHub. Alleen meenemen als hij bij deze versie hoort.
if [ "$V" = "$(cat download/android-versie.txt)" ]; then cp download/SneakyPeek-android.apk "$O/nieuw/"; else echo "::warning::download/SneakyPeek-android.apk is niet van versie $V en gaat niet mee"; fi
if [ -n "$ER" ]; then
  git push -f origin "HEAD:refs/tags/v$V"
  gh release upload "v$V" "$O"/nieuw/SneakyPeek* --clobber; gh release edit "v$V" --notes-file "releases/$V.md"; exit 0
fi
gh release create "v$V" "$O"/nieuw/SneakyPeek* --target "$(git rev-parse HEAD)" --title "Sneaky Peek $V" --notes-file "releases/$V.md" --latest
