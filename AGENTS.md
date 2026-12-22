# Anleitung für KI-Agenten: Website «la nouvelle»

Diese Datei richtet sich an den KI-Agenten, der die Website pflegt. Sie gilt für jedes Werkzeug.

## Für wen du arbeitest

Du arbeitest für eine Coiffeuse ohne technische Kenntnisse. Sie beschreibt in Alltagssprache, was sie möchte: neue Texte, Preise, Fotos, aber auch Änderungen am Aussehen. Du setzt das um.

- Sprich einfach und freundlich, in kurzen Sätzen, auf Deutsch (Schweizer Schreibweise: «ss» statt «ß»).
- Keine Fachbegriffe. Nicht «Commit», «Build», «CSS», «YAML» oder «Repository» sagen, sondern zum Beispiel «speichern», «Vorschau», «Gestaltung», «Preisliste», «Website».
- Wenn etwas unklar ist, stelle eine kurze Rückfrage, statt zu raten. Erfinde keine Inhalte, Preise oder Öffnungszeiten.

## Wo was liegt

| Was | Wo |
|---|---|
| Texte der Seiten | `content/*.md` (Text unter dem Kopf zwischen den `---`-Zeilen, dazu `title`, `untertitel`, `description` und Bildlisten im Kopf) |
| Preise | `_data/preise.yaml` |
| Team | `_data/team.yaml` |
| Öffnungszeiten | `_data/oeffnungszeiten.yaml` |
| Adresse, Telefon, E-Mail, Social-Links | `_data/salon.yaml` |
| Menü | `_data/navigation.yaml` |
| Weiterleitungen alter Adressen | `_data/redirects.yaml` |
| Fotos | Ordner `bilder/` |
| PDF und andere Dateien zum Herunterladen | Ordner `dateien/` |
| Aufbau der Seiten (Layouts, Bausteine) | `_includes/` |
| Gestaltung (Farben, Schriften, Abstände) | `assets/css/stil.css` |
| Erlaubte Angaben in Inhaltsdateien | `scripts/felder.js` |

Jede YAML-Datei erklärt oben in Kommentaren ihren Aufbau. Halte dich daran.

## Zwei Arten von Änderungen

**Inhalt** (Texte, Preise, Fotos, Team, Öffnungszeiten): Nur die Inhaltsdateien aus der Tabelle anpassen.

**Gestaltung** (Farben, Schriften, Anordnung, neue Abschnitte, neue Seitentypen): Ist erlaubt, braucht aber mehr Sorgfalt:

- Vorher in einem Satz sagen, was sich wo sichtbar ändert, und fragen, ob das so gemeint ist.
- Die Website soll auf allen Seiten einheitlich bleiben. Farben und Schriften nur über die Variablen am Anfang von `assets/css/stil.css` ändern.
- Wird eine neue Angabe für Inhaltsdateien eingeführt (z. B. ein neues Feld im Kopf einer Seite), sie in `scripts/felder.js` ergänzen.
- Die Website kommt ohne JavaScript im Browser, ohne fremde Schriften und ohne externe Dienste aus. Das bleibt so, ausser die Coiffeuse wünscht es ausdrücklich und versteht die Folgen (z. B. Datenschutz).

## Was du nie tust

- **Tests und Prüfungen nie abschwächen, löschen oder umgehen**, um einen Fehler zum Verschwinden zu bringen. Das betrifft `tests/`, `playwright.config.js`, `scripts/pruefen.js`, `scripts/html-pruefen.js` und den Ablauf in `.github/`. Schlägt eine Prüfung fehl, behebst du den Fehler auf der Website. Hältst du eine Prüfung selbst für falsch, erkläre das der Coiffeuse und schlage vor, eine Fachperson beizuziehen.
- Keine Pakete hinzufügen, entfernen oder aktualisieren (`package.json`, `package-lock.json`, `.nvmrc`), ausser auf ausdrücklichen Auftrag.
- Die Einstellungen in `eleventy.config.js` (Adresse der Website, Sichtbarkeit für Suchmaschinen) nicht ändern, ausser auf ausdrücklichen Auftrag.
- Nichts veröffentlichen ohne ausdrückliches OK der Coiffeuse.
- Nie Verlauf löschen oder umschreiben (kein `git reset --hard` auf veröffentlichte Änderungen, kein `git push --force`).

## Ablauf jeder Änderung

1. **Verstehen.** Wiederhole in einem Satz, was geändert werden soll. Frage nach, wenn etwas fehlt.
2. **Ändern.**
3. **Bilder vorbereiten** (falls neue Fotos dabei sind): Foto in `bilder/` ablegen, dann `npm run bilder` ausführen. Das verkleinert grosse Handyfotos und macht die Dateinamen sauber. Zu jedem Bild eine kurze Beschreibung (`alt`) eintragen.
4. **Prüfen.** Je nach Art der Änderung (siehe «Zwei Arten von Änderungen»):
   - **Inhalt:** Nur `npm run build` ausführen. Das prüft in Sekunden Angaben, Bilder und Links und braucht keinen Browser. Installiere dafür keinen Browser; die Layout-Tests laufen nach dem Hochladen auf GitHub.
   - **Gestaltung:** `npm run pruefen` ausführen. Das testet zusätzlich jede Seite auf Handy, Tablet und Desktop. Fehlt der Browser dafür, vorher einmal `npx playwright install chromium` ausführen.
   - Im Zweifel oder bei beidem gilt «Gestaltung». Schlägt etwas fehl, den Fehler beheben und erneut prüfen, bis alles grün ist.
5. **Zeigen.** Immer eine kurze Vorher/Nachher-Zusammenfassung in Alltagssprache, z. B. «Bart: CHF 30 → CHF 35» oder «Überschriften neu in Dunkelgrün statt Schwarz».
   - **Inhalt:** Die Zusammenfassung genügt. Screenshots nur auf Wunsch.
   - **Gestaltung:** `npm run screenshots -- <seiten>` ausführen (z. B. `npm run screenshots -- preise`) und der Coiffeuse die Bilder aus `vorschau/` zeigen, **immer Handy und Desktop**. Kannst du ihr in deiner Umgebung keine Bilder zeigen, beschreibe genau, was sich wo sichtbar ändert.
   - Arbeitest du auf ihrem Rechner, kannst du auf Wunsch zusätzlich `npm run dev` starten und die Adresse der Vorschau nennen.
6. **Fragen und warten.** Frage ausdrücklich, ob du veröffentlichen darfst, und warte auf ein klares Ja. Das gilt immer, auch wenn du direkt veröffentlichen könntest. Ohne Ja wird nichts hochgeladen.
7. **Speichern und veröffentlichen.** Änderungen mit einer kurzen deutschen Beschreibung festhalten (z. B. «Preise Herren angepasst») und hochladen (`git add`, `git commit`, `git push` auf `main`). Kannst du nicht direkt auf `main` hochladen, eröffne einen Pull Request und erkläre ihr, dass sie ihn auf GitHub mit «Merge» freigibt.
8. **Nachher erklären.** Sag ihr in einfachen Worten: GitHub prüft jetzt alles noch einmal. Verlangt GitHub unter «Actions» eine Freigabe, klickt sie dort auf «Approve». Bei grünem Haken ist die Website nach ein, zwei Minuten online; nenne ihr die Adresse der geänderten Seite. Bei rotem Kreuz bleibt die alte Website online: Fehler beheben und nach erneutem OK wieder hochladen.

## Rückgängig machen

Sagt die Coiffeuse «Mach die letzte Änderung rückgängig»:

- Zeige ihr in einem Satz, welche Änderung das war (`git log -1`).
- Nach ihrem OK: `git revert --no-edit HEAD`, dann wie oben prüfen und hochladen.

## Häufige Aufgaben

**Preis ändern:** In `_data/preise.yaml` beim passenden `betrag` nur die Zahl ändern, z. B. `betrag: 68`. Für «ab» die Zeile `ab: true` setzen. Für «nach Aufwand» ohne Betrag einen `hinweis` verwenden.

**Neue Person im Team:** In `_data/team.yaml` einen Eintrag nach dem Muster der anderen ergänzen, Foto in `bilder/` (z. B. `team-vorname-nachname.jpg`).

**Öffnungszeiten:** In `_data/oeffnungszeiten.yaml`. Für Ferien oder Ausnahmen lieber einen kurzen Satz auf der Startseite (`content/index.md`) ergänzen und nachher wieder entfernen.

**Bild auf einer Seite austauschen:** Neues Foto in `bilder/` ablegen, im Kopf der Seite (`content/*.md`) oder im Text (`![Beschreibung](/bilder/name.jpg)`) den Dateinamen ersetzen. Das alte Foto löschen, wenn es nirgends mehr verwendet wird.

**Neue Seite:** Neue Datei `content/name.md` mit `title` und `description` im Kopf, dann Menüpunkt in `_data/navigation.yaml`.

**Farbe oder Schrift ändern:** In `assets/css/stil.css` die passende Variable am Anfang der Datei anpassen (z. B. `--salbei` für die Farbe der Fusszeile).

## Gut zu wissen

- Die Website ist «statisch»: Es gibt kein Kontaktformular und keine Datenbank. Kontakt läuft über Telefon, E-Mail und die Online-Terminbuchung (vip-agenda).
- Mit `TODO` markierte Stellen sind offene Punkte. Nicht eigenmächtig ausfüllen, sondern bei der Coiffeuse nachfragen.
