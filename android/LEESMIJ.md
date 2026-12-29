# Sneaky Peek voor Android TV bouwen

Nodig: JDK 17 of hoger, Python 3, Gradle 8.13 of hoger en de Android SDK (`ANDROID_HOME`, platform 36).

    ./maak.sh ../uit

- `build.sh` maakt van de tv-app in `../app` de webpagina voor Android; `android.js` vervangt Samsungs speler.
- `Player.java` speelt video af met ExoPlayer (Media3). Geluid dat de tv niet kent, zoals DTS, gaat via FFmpeg.
- `MainActivity.java` legt de webpagina over de video en geeft de knoppen van de afstandsbediening door.
- Zonder eigen sleutel (`SNEAKY_KEY` en `SNEAKY_KEY_PASS`) krijg je een app met een testsleutel. Gebruik voor updates altijd dezelfde sleutel.
- De kant-en-klare app staat in `../download`. De workflow voor releases bouwt hem niet, want de sleutel staat niet op GitHub, maar neemt hem mee als `../download/android-versie.txt` dezelfde versie noemt. Werk bij een nieuwe versie beide bestanden bij.
