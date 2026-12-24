#!/bin/bash
# Maakt SneakyPeek.wgt (de tv-app) en SneakyPeek.zip (met de uitleg als webpagina's). Gebruik: tv.sh <uitvoermap>
set -e
R=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1"; O=$(cd "$1" && pwd); T=$(mktemp -d)
css='<style>body{max-width:860px;margin:40px auto;padding:0 20px;font:17px/1.6 system-ui,sans-serif;color:#222}img{max-width:100%;border-radius:10px}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px 10px;text-align:left;vertical-align:top}pre{background:#f4f4f4;padding:14px;overflow:auto;border-radius:8px}pre code{padding:0}code{background:#eee;padding:1px 5px;border-radius:4px}blockquote{border-left:4px solid #f5a623;margin:0;padding:2px 16px;background:#fff8ec}</style>'
G=https://github.com/Sanderhoi/sneaky-peek; cd "$R"
rm -rf "$O/SneakyPeek" "$O/SneakyPeek.wgt" "$O/SneakyPeek.zip"; mkdir "$O/SneakyPeek"
(cd app && zip -qrX "$O/SneakyPeek.wgt" .)
cp -r app installeer.bat "$O/SneakyPeek.wgt" "$O/SneakyPeek/"
echo "$css" > "$T/h.html"
page() { # bron, map voor de afbeeldingen, titel, bestand
  sed -E -e 's~\]\(\.\./README\.md#[a-z0-9-]*\)~](1-Installeren.html)~g; s~\]\((docs/)?handleiding\.md~](2-Handleiding.html~g; s~\]\((docs/)?installeren-tizen-studio\.md~](3-Installeren-met-Tizen-Studio.html~g; s~\]\((docs/)?installeren-pc\.md~](4-Installeren-op-de-pc.html~g; s~\]\((docs/)?gelijk-op-tv-en-pc\.md~](5-Tv-en-pc-gelijk.html~g' \
    -e "s~\]\(pc/LEESMIJ\.md\)~]($G/blob/main/pc/LEESMIJ.md)~g" \
    -e 's~^1\. Download \[SneakyPeek\.wgt\]\([^)]*\)~1. Zoek `SneakyPeek.wgt` in deze map~; /^De tv-app met alle uitleg erbij is er ook/d; s~\| \[SneakyPeek\.wgt\]\([^)]*\) \|~| `SneakyPeek.wgt` in deze map |~' "$1" > "$T/p.md"
  pandoc -f gfm -t html5 -s --embed-resources --resource-path="$2" -H "$T/h.html" -M lang=nl -M title="$3" -V title= --metadata pagetitle="$3" "$T/p.md" -o "$O/SneakyPeek/$4"
}
page README.md . "Sneaky Peek installeren" 1-Installeren.html
page docs/handleiding.md docs "Zo werkt Sneaky Peek" 2-Handleiding.html
page docs/installeren-tizen-studio.md docs "Installeren met Tizen Studio" 3-Installeren-met-Tizen-Studio.html
page docs/installeren-pc.md docs "Sneaky Peek op een Windows-pc" 4-Installeren-op-de-pc.html
page docs/gelijk-op-tv-en-pc.md docs "Alles gelijk op je tv en pc" 5-Tv-en-pc-gelijk.html
(cd "$O" && zip -qrX SneakyPeek.zip SneakyPeek); rm -rf "$O/SneakyPeek" "$T"
