# Tiefenruh als eigene Webseite (Cloudflare)

Freunde spielen mit Link und Passwort mit, ohne Konto.

## Einmal einrichten

1. [dash.cloudflare.com](https://dash.cloudflare.com) öffnen → **Workers & Pages** → **Create application**.
2. **GitHub** wählen und das Repo `koop-horror-shooter` auswählen. Steht es nicht in der Liste, dort den Zugriff von Cloudflare auf dieses Repo erlauben.
3. Einstellungen eintragen:

   | Feld | Wert |
   | --- | --- |
   | Project name | `tiefenruh` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Path / Root directory (unter Advanced settings) | `web` |

4. **Save and Deploy** bzw. **Deploy** drücken und warten, bis der Bau fertig ist.
5. Im neuen Worker **Settings** → **Variables and Secrets** → **Add**: Typ **Secret**, Name `PASSWORT`, als Wert euer Passwort. Danach **Deploy**.
6. Den Link `tiefenruh.….workers.dev` öffnen. Bis Schritt 5 erledigt ist, bleibt die Seite gesperrt.

Cloudflare baut den Zweig `main`. Der Ordner `web` muss also dort liegen, oder du stellst unter **Settings** → **Builds** einen anderen Zweig ein.

Nimm ein langes Passwort, das du sonst nirgends benutzt. Wenn du es änderst, müssen sich alle neu anmelden.

## Zusammen spielen

**Mehrspieler** → **Lobby erstellen** → **Einladungslink kopieren**. Link und Passwort an die Freunde schicken.

## Aufbau

- `spiel/` – Spiel: Quelltexte in `src/`, Modelle, Bilder und Töne in `dateien/`
- `client/verbindung.js` – Verbindung im Browser
- `server/` – Passwortseite und Raum (Durable Object)
- `build.mjs` – baut `dist/`

Auf dem eigenen Rechner testen: `npm install`, eine Datei `.dev.vars` mit `PASSWORT=test` anlegen, dann `npm run dev`.

## Grenzen im kostenlosen Tarif

100.000 Anfragen pro Tag für das ganze Cloudflare-Konto (Stand Dezember 2026). Das erste Laden braucht rund 470 davon, danach kommt fast alles aus dem Speicher des Browsers. Nachrichten im Spiel zählen zu einem Zwanzigstel, zu viert sind das rund 10.000 pro Stunde. Ist das Limit erreicht, geht es um 0 Uhr UTC weiter.

## Windows-Programm mit eigenem Server

Statt der Webseite gibt es das Spiel auch als `Tiefenruh.exe`. Bei Cloudflare läuft dann nur der kleine Server `tiefenruh-server` (`wrangler.server.jsonc`), ohne Spieldateien.

- Server hochladen: `npx wrangler deploy -c wrangler.server.jsonc`
- Der Zugangsschlüssel liegt bei Cloudflare als Secret `SCHLUESSEL` und steht im fertigen Spiel in `spiel/server.js`. Er gehört nicht ins Repo.
- Programm bauen: im Ordner `programm` eine Datei `server.json` mit `{ "url": "wss://….workers.dev", "key": "…" }` anlegen, dann `npm install` und `npm run build`. Ergebnis: `programm/fertig/`.
