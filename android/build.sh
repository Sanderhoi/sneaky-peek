#!/bin/bash
# Zet de app van de tv klaar voor Android, in build-app. Gebruik: build.sh [map van de tv-app]
set -e; cd "$(dirname "$0")"; rm -rf build-app; cp -r "${1:-../app}" build-app; rm build-app/config.xml build-app/icon.png; cp android.js lift.js build-app/js/
python3 - <<'P'
s=open('build-app/index.html',encoding='utf8').read()
for a,b in [('<script src="$WEBAPIS/webapis/webapis.js"></script>','<script src="js/android.js"></script>'),('<object id="av" type="application/avplayer"></object>\n',''),('<script src="js/app.js"></script>','<script src="js/app.js"></script>\n<script src="js/lift.js"></script>')]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open('build-app/index.html','w',encoding='utf8').write(s)
P
