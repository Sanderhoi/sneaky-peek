# De pc-versie bouwen

Voor wie de broncode wil gebruiken. Wil je alleen kijken, neem dan de [kant-en-klare versie](../docs/installeren-pc.md).

De pc-versie gebruikt de tv-app uit `../app`, in een venster van Electron. De video wordt afgespeeld door mpv.

1. Zorg voor Linux met Node.js, Python 3, ImageMagick en NSIS (`makensis`).
2. Voer in deze map `npm install` uit.
3. Voer `../bouwen/mpv.sh` uit. Dat haalt de videospeler mpv op. De gebruikte versie en de broncode daarvan staan in `mpv/LICENTIE.txt`.
4. Voer `./maak.sh <map>` uit. Het installatieprogramma komt in die map.
