#!/bin/bash
# Maakt de pc-versie uit dezelfde app als die van de tv. Gebruik: build.sh [map van de tv-app]
set -e; cd "$(dirname "$0")"; SRC=${1:-../app}; rm -rf app; cp -r "$SRC" app; rm app/config.xml app/icon.png; cp pc.js mouse.js update-ui.js app/js/; cat pc.css >> app/style.css
python3 - <<'P'
s=open('app/index.html',encoding='utf8').read()
for a,b in [('<script src="$WEBAPIS/webapis/webapis.js"></script>','<script src="js/pc.js"></script>'),('<object id="av" type="application/avplayer"></object>\n',''),('<script src="js/app.js"></script>','<script src="js/mouse.js" defer></script>\n<script src="js/update-ui.js" defer></script>\n<script src="js/app.js"></script>')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open('app/index.html','w',encoding='utf8').write(s)
P
