# Sneaky Peek op een tv met Android TV of Google TV

Voor tv's met Android TV of Google TV (onder andere veel modellen van Philips, Sony en TCL) en voor losse kastjes en sticks met Google TV. Je hebt Android 6 of hoger nodig.

> **Philips:** niet elke Philips-tv heeft Android. Staat de **Google Play Store** op de tv, dan zit je goed. Modellen met Titan OS of Saphi kunnen deze app niet installeren. Daarvoor is een los kastje of een stick met Google TV een oplossing.

> **Dit is een proefversie.** Hij is getest op een nagemaakte Android TV (Android 9) op de computer, met nagemaakte zenders en films. Op een echte tv is hij nog niet geprobeerd. Werkt er iets niet, laat dan bij [Issues](https://github.com/Sanderhoi/sneaky-peek/issues) weten welk model tv je hebt en wat er gebeurt.

Download: [SneakyPeek-android.apk](https://github.com/Sanderhoi/sneaky-peek/releases/download/v2.2.0/SneakyPeek-android.apk)

## Installeren met een usb-stick

1. Zet `SneakyPeek-android.apk` op een usb-stick en steek die in de tv.
2. Installeer op de tv een bestandsbeheerder uit de Play Store, bijvoorbeeld **File Commander** of **X-plore**.
3. Open daarmee de usb-stick en kies `SneakyPeek-android.apk`.
4. De tv vraagt of deze app onbekende apps mag installeren. Kies **Instellingen**, zet de bestandsbeheerder aan en ga terug.
5. Kies **Installeren**. Waarschuwt Play Protect, dan komt dat doordat de app niet uit de Play Store komt. Kies **Meer informatie** en dan **Toch installeren**.
6. Sneaky Peek staat daarna bij de apps op het beginscherm.

De namen in de menu's verschillen per tv.

## De eerste keer openen

Kies **Continue without** als je alleen op deze tv kijkt, of **Connect my storage** om alles gelijk te houden met je andere tv of pc. Zie [je eigen opslag](gelijk-op-tv-en-pc.md). Vul daarna de gegevens van je IPTV-aanbieder in.

## Bedienen

De app werkt hetzelfde als op een Samsung-tv: zie [zo werkt de app](handleiding.md). Heeft je afstandsbediening geen kleurknoppen, dan zet je een favoriet met de knop **Favourite** onder in beeld.

## Bijwerken

Installeer het nieuwe bestand over de oude app heen. Verwijder de oude app niet, dan blijven je gebruikers en favorieten staan.

## Werkt iets niet?

| Probleem | Oplossing |
|---|---|
| *App niet geïnstalleerd* | Er staat al een versie op die met een andere sleutel is gemaakt. Verwijder die eerst. Je gegevens in de app gaan dan verloren. |
| Het scherm is leeg of ziet er vreemd uit | Werk **Android System WebView** bij in de Play Store. |
| Een zender blijft zwart | Zet *Settings > Playback > Live TV format* op **HLS**. |
