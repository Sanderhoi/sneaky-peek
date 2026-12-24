# Alles gelijk op je tv en pc

Begin een film op de tv en kijk op de pc verder. Je gebruikers, IPTV-logins, favorieten, vinkjes en kijkvoortgang zijn dan op al je apparaten hetzelfde.

Daarvoor maak je een eigen, gratis opslag bij Firebase, een dienst van Google. Alleen jij kunt erbij; de makers van Sneaky Peek niet. Het is niet verplicht: zonder opslag werkt de app ook, maar dan blijft alles op één apparaat.

Dit doe je **één keer**, op een computer. Reken op ongeveer een kwartier. Je hebt een Google-account nodig, maar geen creditcard. Vraagt Firebase daar toch om, stop dan: je zit dan bij een betaald plan.

> De afbeeldingen van Firebase zijn nagetekend. Knoppen kunnen bij jou net anders heten of op een andere plek staan.

## Deel 1: je opslag maken

### Stap 1. Maak een project

1. Ga naar [console.firebase.google.com](https://console.firebase.google.com), log in met Google en kies **Create a project**. Verzin een naam, bijvoorbeeld `my-sneaky-peek`.
2. Zet Google Analytics uit als ernaar gevraagd wordt.
3. Klik op **Continue** en wacht tot het project klaar is.

![Een project maken](afbeeldingen/firebase-1-project.jpg)

### Stap 2. Zet inloggen met een wachtwoord aan

Ga links naar **Security > Authentication** en klik op **Get started**.

1. Open **Sign-in method**.
2. Kies **Email/Password**.
3. Zet alleen de bovenste schakelaar aan. De tweede blijft uit.
4. Klik op **Save**.

![Inloggen met een wachtwoord aanzetten](afbeeldingen/firebase-2-inloggen.jpg)

Je hoeft zelf geen gebruiker toe te voegen. Dat doet Sneaky Peek straks.

### Stap 3. Maak de database

Ga links naar **Databases & Storage > Firestore** en klik op **Create database**.

1. Kies **Standard edition**.
2. Kies een locatie bij je in de buurt, bijvoorbeeld `europe-west4` (Nederland). Dit kun je later niet meer veranderen.
3. Kies **Production mode**.
4. Klik op **Create**.

![De database maken](afbeeldingen/firebase-3-database.jpg)

### Stap 4. Zet de beveiliging erin

**Sla deze stap niet over.** De regels zorgen dat alleen iemand met jouw wachtwoord bij je gegevens komt.

1. Open in Firestore het tabblad **Rules**.
2. Haal alles weg wat er staat. Kopieer de tekst hieronder en plak die erin.
3. Klik op **Publish**.

![De beveiligingsregels plakken](afbeeldingen/firebase-4-regels.jpg)

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Alleen wie met het wachtwoord van Sneaky Peek is ingelogd
    function eigenaar() {
      return request.auth != null && request.auth.token.email == 'me@sneakypeek.example';
    }
    match /accounts/{uid} {
      allow read, write: if eigenaar() && request.auth.uid == uid;
      match /d/{doc} {
        allow read, write: if eigenaar() && request.auth.uid == uid;
      }
    }
    // De web-API-sleutel (niet geheim), zodat je op de tv alleen de project-ID hoeft te typen
    match /link/app {
      allow get: if true;
      allow create, delete: if eigenaar();
    }
  }
}
```

Je hoeft in deze tekst niets te veranderen, ook niet het e-mailadres. Dat is geen echt adres; de app gebruikt het om bij jouw opslag in te loggen.

### Stap 5. Maak een app aan

Klik op het tandwiel, open **Project settings** en ga naar **Your apps**.

1. Klik op het teken `</>`.
2. Vul als naam `Sneaky Peek` in. Firebase Hosting heb je niet nodig.
3. Klik op **Register app**.

![Een app aanmaken](afbeeldingen/firebase-5-app.jpg)

### Stap 6. Kopieer het blokje

Je ziet nu een blokje tekst met onder andere:

1. `apiKey`: de sleutel
2. `projectId`: jouw **code**

![De sleutel en de code](afbeeldingen/firebase-6-code.jpg)

Kopieer het hele blokje. Je vindt het later terug bij **Project settings > Your apps**.

## Deel 2: Sneaky Peek koppelen

### Het eerste apparaat

Begin het liefst op de pc, want daar kun je plakken. De tv kan ook, maar dan typ je de code en de sleutel over.

1. Kies **Connect my storage** als je de app voor het eerst opent. Gebruik je hem al, ga dan naar *Settings > My storage*.

   ![Het startscherm](afbeeldingen/opslag-start.jpg)

2. Plak het hele blokje bij **Code** en verzin bij **Password** een wachtwoord van minstens 8 tekens. Kies **Connect**.

   ![Code en wachtwoord invullen](afbeeldingen/opslag-koppelen.jpg)

3. De app ziet dat je opslag nog leeg is. Controleer of de code en de sleutel zijn ingevuld, typ hetzelfde wachtwoord nog een keer en kies **Connect**.

   ![De eerste keer koppelen](afbeeldingen/opslag-eerste-keer.jpg)

**Bewaar je wachtwoord goed.** Niemand kan het voor je opzoeken.

### Elk volgend apparaat

Kies ook daar **Connect my storage**. Vul nu alleen je **code** in (de `projectId`, bijvoorbeeld `my-sneaky-peek-1a2b3`) en hetzelfde wachtwoord. De sleutel is niet meer nodig. Je gebruikers verschijnen vanzelf en je blijft ingelogd.

## Goed om te weten

![De instellingen van je opslag](afbeeldingen/opslag-instellingen.jpg)

Bij *Settings > My storage* kun je meteen gelijkzetten (**Sync now**), je wachtwoord veranderen, een apparaat loskoppelen of alles uit je opslag verwijderen.

- Tijdens het kijken wordt je plek elke minuut bewaard, en meteen als je pauzeert of stopt.
- Geen internet? Dan gaat de app gewoon door en zet hij alles later gelijk.
- Je IPTV-logins worden op je eigen apparaat versleuteld voordat ze naar de opslag gaan. Namen, favorieten en kijkgeschiedenis zijn niet versleuteld, maar wel afgeschermd met de regels uit stap 4.
- De code en de sleutel zijn niet geheim, je wachtwoord wel. Geef je wachtwoord aan niemand: iemand die het heeft, kan ook je IPTV-login lezen.
- Dit past normaal ruim binnen het gratis plan. Als de daglimiet toch op is, werkt de app door en zet hij alles later gelijk.

## Werkt iets niet?

| Probleem | Oplossing |
|---|---|
| Het wachtwoord klopt niet | Gebruik het wachtwoord dat je zelf in Sneaky Peek hebt gekozen, niet dat van Google. |
| De app vraagt op een tweede apparaat om de sleutel | Controleer of de code precies klopt. |
| Koppelen mislukt de eerste keer | Loop stap 2, 3 en 4 na. Meestal staat **Email/Password** nog uit of zijn de regels niet gepubliceerd. |
| Wachtwoord vergeten | Verwijder in Firebase bij **Authentication > Users** de gebruiker. Koppel daarna een apparaat waar je gegevens nog op staan opnieuw, met een nieuw wachtwoord. Dat apparaat zet alles weer in de opslag. |
