# Sneaky Peek

Een snelle IPTV-app voor Samsung-tv's, Android TV en Windows-pc's, met live tv, films en series.

![Het beginscherm van Sneaky Peek](docs/afbeeldingen/beginscherm.jpg)

- Meerdere gebruikers, elk met een eigen IPTV-account, favorieten en kijkgeschiedenis
- Verdergaan waar je was gebleven, en zien welke afleveringen je al hebt bekeken
- Begin op de tv en kijk verder op de pc, met je eigen gratis opslag
- Zoeken door alles tegelijk, ook als je een typefout maakt
- 40 thema's, en je kunt er zelf een maken van een film of serie
- Intro's overslaan met één knop, en aan het einde meteen door naar de volgende aflevering
- Tv-gids, ondertiteling, audiokeuze en zappen met de afstandsbediening

> **Er zitten geen zenders, films of series in deze app.** Je hebt een eigen IPTV-aanbieder nodig die je een serverlink, gebruikersnaam en wachtwoord geeft (Xtream Codes). Gebruik een aanbieder die de rechten heeft voor wat hij uitzendt.

## Wat wil je doen?

| | Download | Uitleg |
|---|---|---|
| **Samsung-tv** | [SneakyPeek.wgt](https://github.com/Sanderhoi/sneaky-peek/releases/latest/download/SneakyPeek.wgt) | [Installeren op de tv](#installeren) |
| **Android TV of Google TV** (proefversie) | [SneakyPeek-android.apk](https://github.com/Sanderhoi/sneaky-peek/raw/main/download/SneakyPeek-android.apk) | [Installeren op Android TV](https://github.com/Sanderhoi/sneaky-peek/blob/main/docs/installeren-android-tv.md) |
| **Windows-pc** | [SneakyPeek-pc.exe](https://github.com/Sanderhoi/sneaky-peek/releases/latest/download/SneakyPeek-pc.exe) | [Installeren op de pc](docs/installeren-pc.md) |
| **Tv en pc gelijk** | niets extra's nodig | [Je eigen opslag maken](docs/gelijk-op-tv-en-pc.md) |
| **De app leren kennen** | | [Zo werkt de app](docs/handleiding.md) |

![Een film kijken op een Windows-pc](docs/afbeeldingen/pc-kijken.jpg)

> **De Android TV-versie is een proefversie.** Hij is alleen getest op een nagemaakte Android TV op de computer, nog niet op een echte tv. Werkt er iets niet, laat het dan weten bij [Issues](https://github.com/Sanderhoi/sneaky-peek/issues).

De tv-app met alle uitleg erbij is er ook [als zip](https://github.com/Sanderhoi/sneaky-peek/releases/latest/download/SneakyPeek.zip).

Alle versies, met wat er nieuw is, staan bij [Releases](https://github.com/Sanderhoi/sneaky-peek/releases). De links hierboven geven altijd de nieuwste. De Android TV-app staat niet bij de releases, maar in de map [download](https://github.com/Sanderhoi/sneaky-peek/tree/main/download).

## Wat heb je nodig voor de tv?

- Een Samsung-tv met Tizen 4.0 of hoger (ongeveer vanaf 2018)
- Een Windows-pc, Mac, Linux-pc of Android-telefoon op hetzelfde netwerk als de tv
- Een gratis [Samsung-account](https://account.samsung.com)

## Installeren

Deze stappen zijn voor een Samsung-tv. Heb je Android TV of Google TV, volg dan [deze uitleg](https://github.com/Sanderhoi/sneaky-peek/blob/main/docs/installeren-android-tv.md). Voor de pc is er een [eigen uitleg](docs/installeren-pc.md).

De app staat niet in de Samsung-winkel. Je zet hem erop met [Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung), een gratis programma van andere makers.

### 1. Downloaden

1. Download [SneakyPeek.wgt](https://github.com/Sanderhoi/sneaky-peek/releases/latest/download/SneakyPeek.wgt). Dit is de app zelf. Je hoeft hem niet te openen.
2. Installeer [Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung#get-it) op je computer of Android-telefoon.

### 2. Ontwikkelaarsmodus aanzetten op de tv

1. Open **Apps** op de tv. Zie je daar **App-instellingen**, open die dan eerst.
2. Toets `12345` op de afstandsbediening. Heeft die geen cijfers, gebruik dan de knop **123**.
3. Zet **Developer mode** aan.
4. Vul bij **Host PC IP** het IP-adres in van je **computer of telefoon**, dus niet dat van de tv. Apps2Samsung laat dit adres zien. Op Windows vind je het ook met `ipconfig` in de opdrachtprompt, achter *IPv4-adres*.
5. Zet de tv helemaal uit en weer aan: houd de aan-uitknop ingedrukt tot je het Samsung-logo ziet. Alleen stand-by is niet genoeg.

![Het venster Developer mode op de tv, nagetekend](docs/afbeeldingen/tv-ontwikkelaarsmodus.jpg)

### 3. Sneaky Peek op de tv zetten

1. Open Apps2Samsung en kies je tv.
2. Kies **Een bestand installeren…** en daarna `SneakyPeek.wgt`.
3. Druk op **Installeren**. De eerste keer log je in met je Samsung-account. Daarmee wordt een certificaat gemaakt, zodat je tv de app accepteert.
4. Open **Sneaky Peek** bij de apps op je tv en kies **Continue without** als je alleen op deze tv kijkt. Wil je tv en pc gelijk houden, maak dan eerst [je eigen opslag](docs/gelijk-op-tv-en-pc.md). Dat kan ook later.
5. Vul de gegevens van je IPTV-aanbieder in.

![De eerste keer openen](docs/afbeeldingen/opslag-start.jpg)

![De gegevens van je aanbieder invullen](docs/afbeeldingen/inloggen.jpg)

Lees daarna [hoe de app werkt](docs/handleiding.md).

Gebruik je liever alleen de programma's van Samsung zelf? Dat kan ook, maar het is meer werk: [installeren met Tizen Studio](docs/installeren-tizen-studio.md).

## Bijwerken

Download [SneakyPeek.wgt](https://github.com/Sanderhoi/sneaky-peek/releases/latest/download/SneakyPeek.wgt) opnieuw en herhaal stap 3. Verwijder de oude app niet en gebruik dezelfde computer of telefoon, dan blijven je gebruikers en favorieten staan. De pc-versie werk je bij door [het nieuwe bestand](docs/installeren-pc.md) eroverheen te installeren.

## Werkt iets niet?

| Probleem | Oplossing |
|---|---|
| De tv wordt niet gevonden | Zet een VPN uit en controleer of de tv aanstaat en op hetzelfde netwerk zit. Klopt het adres bij *Host PC IP* nog? Dat kan veranderen. |
| *Author certificate not match* | De app is eerder met een ander certificaat geïnstalleerd. Verwijder hem van de tv en installeer opnieuw. Je gegevens in de app gaan dan verloren. |
| Windows houdt Apps2Samsung tegen | Dat komt door Smart App Control. Gebruik een andere computer of een Android-telefoon. Uitzetten kan, maar op veel pc's kun je het daarna niet zomaar weer aanzetten. |
| Inloggen in Sneaky Peek mislukt | Neem de serverlink precies over, met `http://` en het nummer achter de dubbele punt. |
| Een zender blijft zwart | Zet *Settings > Playback > Live TV format* op **HLS**. |
| Windows houdt Sneaky Peek tegen | Klik op **Meer informatie** en daarna op **Toch uitvoeren**. Zie de [uitleg voor de pc](docs/installeren-pc.md). |
| Koppelen met je opslag lukt niet | Kijk bij [Werkt iets niet?](docs/gelijk-op-tv-en-pc.md#werkt-iets-niet) in de uitleg over de opslag. |
| Een film of zender start niet | Kijkt er al iemand met hetzelfde account? Veel aanbieders staan maar één kijker tegelijk toe. |

Meer hulp bij de installatie staat in de [vragenlijst van Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung/wiki/FAQ).

## Privacy

Zonder opslag blijven je gebruikers, logins, favorieten en kijkgeschiedenis op je tv of pc. Je inloggegevens gaan alleen naar je eigen IPTV-aanbieder. Koppel je een eigen Firebase, dan staan ze ook daar, in een project dat alleen van jou is. Je IPTV-logins zijn daar versleuteld. Maak je een thema van een serie zonder achtergrondfoto, dan zoekt de app op de naam van die serie bij [TVmaze](https://www.tvmaze.com). Start je een aflevering, dan zoekt de app de introtijden op: de naam van de serie gaat naar TVmaze, en het nummer van de serie, het seizoen en de aflevering gaan naar [TheIntroDB](https://theintrodb.org) en soms [IntroDB](https://introdb.app). Je login of gebruikersnaam gaat daar niet heen. De pc-versie kijkt bij het opstarten en daarna om de 6 uur op GitHub of er een nieuwe versie is. Op het apparaat zelf staat je IPTV-wachtwoord onversleuteld in de gegevens van de app.

## Over dit project

Dit is een hobbyproject en hoort niet bij Samsung, Apps2Samsung, TVmaze, TheIntroDB of IntroDB. De lettertypes in `app/fonts` hebben hun eigen licentie, die ernaast staat. De pc-versie speelt video af met [mpv](https://mpv.io), een los programma onder de GPL. Hoe je de pc-versie zelf bouwt, staat in [pc/LEESMIJ.md](pc/LEESMIJ.md). De Android TV-versie speelt video af met [Media3 ExoPlayer](https://github.com/androidx/media) (Apache 2.0) en de [FFmpeg-uitbreiding van Jellyfin](https://github.com/jellyfin/jellyfin-androidx-media) (GPL 3.0).
