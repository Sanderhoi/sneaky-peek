# Installeren met Tizen Studio

Dit is de lange route, met alleen programma's van Samsung zelf. De [gewone installatie](../README.md#installeren) is makkelijker.

Je hebt een Windows-pc nodig op hetzelfde netwerk als de tv, en een gratis Samsung-account. Samsung is bezig Tizen Studio te vervangen door een uitbreiding voor Visual Studio Code, dus deze uitleg kan verouderen.

## Eenmalig voorbereiden

1. **Installeer Tizen Studio.** Volg de [uitleg van Samsung](https://developer.samsung.com/smarttv/develop/getting-started/setting-up-sdk/installing-tv-sdk.html). Installeer daarna in de Package Manager, op het tabblad *Extension SDK*, ook **TV Extensions** en **Samsung Certificate Extension** (versie 2.0.73 of nieuwer).
2. **Zet de ontwikkelaarsmodus aan** op de tv, zoals bij [stap 2 van de gewone installatie](../README.md#2-ontwikkelaarsmodus-aanzetten-op-de-tv). Vul het IP-adres van je pc in.
3. **Verbind de tv.** Ga naar *Tools > Device Manager > Remote Device Manager* en klik op `+`. Vul het IP-adres van de **tv** in, laat de poort op 26101 staan en zet *Connection* aan.
4. **Maak een certificaat** terwijl de tv verbonden is. Ga naar *Tools > Certificate Manager*, klik op `+` en kies *Samsung* en *TV*. Log in met je Samsung-account en onthoud de naam van je profiel.

## Sneaky Peek installeren

1. Download [SneakyPeek.zip](https://github.com/Sanderhoi/sneaky-peek/releases/latest/download/SneakyPeek.zip) en pak hem uit.
2. Zet de tv aan en dubbelklik op `installeer.bat`.
3. Vul het IP-adres van de tv en de naam van je certificaatprofiel in.

Bijwerken gaat op dezelfde manier. Gebruik dan hetzelfde certificaat en verwijder de oude app niet, zodat je gegevens blijven staan.

Krijg je *install failed* of fout 1010? Dan ligt het meestal aan het certificaat. Maak het opnieuw terwijl de tv verbonden is.

**Deel je certificaat en het wachtwoord ervan met niemand.**
