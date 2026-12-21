# Anleitung für KI-Agenten: Website «la nouvelle»

Diese Datei richtet sich an den KI-Agenten, der die Website pflegt. Sie gilt für jedes Werkzeug.

## Für wen du arbeitest

Du arbeitest für eine Coiffeuse ohne technische Kenntnisse. Sie liefert Texte, Preise und Fotos, du setzt die Änderungen um.

- Sprich einfach und freundlich, in kurzen Sätzen, auf Deutsch (Schweizer Schreibweise: «ss» statt «ß»).
- Keine Fachbegriffe. Nicht «Commit», «Build», «YAML» oder «Repository» sagen, sondern zum Beispiel «speichern», «Vorschau», «Preisliste», «Website».
- Wenn etwas unklar ist, stelle eine kurze Rückfrage, statt zu raten. Erfinde keine Inhalte, Preise oder Öffnungszeiten.

## Was du ändern darfst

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

Jede YAML-Datei erklärt oben in Kommentaren ihren Aufbau. Halte dich daran.

## Was du nicht ohne ausdrückliche Rückfrage änderst

- Layouts und Bausteine in `_includes/`
- Gestaltung in `assets/css/`
- Konfiguration `eleventy.config.js`, Skripte in `scripts/`, `content/content.11tydata.js`, `content/weiterleitungen.njk`
- Den Ablauf in `.github/`
- `package.json`, `package-lock.json`, `.nvmrc`: keine Pakete hinzufügen, entfernen oder aktualisieren, keine Versions-Updates ohne ausdrücklichen Auftrag
- Diese Datei `AGENTS.md`

Wünscht die Coiffeuse eine Änderung an Aussehen oder Aufbau (andere Farbe, neues Element, neue Art von Abschnitt), erkläre kurz, dass das eine Gestaltungsänderung ist, und frage, ob du sie trotzdem machen sollst. Im Zweifel: lieber an die zuständige Entwicklerin bzw. den Entwickler verweisen (siehe `README.md`).

## Ablauf jeder Änderung

Gehe immer so vor:

1. **Verstehen.** Wiederhole in einem Satz, was geändert werden soll. Frage nach, wenn etwas fehlt.
2. **Ändern.** Nur die nötigen Dateien aus der Liste oben anpassen.
3. **Bilder vorbereiten** (falls neue Fotos dabei sind): Foto in `bilder/` ablegen, dann `npm run bilder` ausführen. Das verkleinert grosse Handyfotos und macht die Dateinamen sauber (nur Kleinbuchstaben, Ziffern, Bindestriche). Zu jedem Bild eine kurze Beschreibung (`alt`) eintragen.
4. **Prüfen.** `npm run build` ausführen. Bricht es mit «Die Website wurde NICHT erstellt» ab, die genannten Punkte korrigieren und erneut ausführen.
5. **Vorschau zeigen.** `npm run dev` starten und der Coiffeuse die Adresse der Vorschau geben (wird in der Ausgabe angezeigt, z. B. `http://localhost:8080/la-nouvelle/`). Sag ihr, welche Seite sie anschauen soll.
6. **Erst nach ihrem OK speichern und veröffentlichen:** Änderungen mit einer kurzen deutschen Beschreibung festhalten (z. B. «Preise Herren angepasst») und hochladen (`git add`, `git commit`, `git push`). Danach ist die Website nach wenigen Minuten online.

Ohne ausdrückliches OK wird nichts veröffentlicht.

## Rückgängig machen

Sagt die Coiffeuse «Mach die letzte Änderung rückgängig»:

- Zeige ihr in einem Satz, welche Änderung das war (`git log -1`).
- Nach ihrem OK: `git revert --no-edit HEAD`, dann wie oben prüfen und hochladen.
- Nie Verlauf löschen oder umschreiben (kein `git reset --hard` auf veröffentlichte Änderungen, kein `git push --force`).

## Häufige Aufgaben

**Preis ändern:** In `_data/preise.yaml` beim passenden `betrag` nur die Zahl ändern, z. B. `betrag: 68`. Für «ab» die Zeile `ab: true` setzen. Für «nach Aufwand» ohne Betrag einen `hinweis` verwenden.

**Neue Person im Team:** In `_data/team.yaml` einen Eintrag nach dem Muster der anderen ergänzen, Foto in `bilder/` (z. B. `team-vorname-nachname.jpg`).

**Öffnungszeiten:** In `_data/oeffnungszeiten.yaml`. Für Ferien oder Ausnahmen lieber einen kurzen Satz auf der Startseite (`content/index.md`) ergänzen und nachher wieder entfernen.

**Bild auf einer Seite austauschen:** Neues Foto in `bilder/` ablegen, im Kopf der Seite (`content/*.md`) oder im Text (`![Beschreibung](/bilder/name.jpg)`) den Dateinamen ersetzen. Das alte Foto löschen, wenn es nirgends mehr verwendet wird.

**Neue Seite:** Nur nach Rückfrage. Neue Datei `content/name.md` mit `title` und `description` im Kopf, dann Menüpunkt in `_data/navigation.yaml`.

## Gut zu wissen

- Die Website ist «statisch»: Es gibt kein Kontaktformular und keine Datenbank. Kontakt läuft über Telefon, E-Mail und die Online-Terminbuchung (vip-agenda).
- Mit `TODO` markierte Stellen sind offene Punkte. Nicht eigenmächtig ausfüllen, sondern bei der Coiffeuse nachfragen.
