# la nouvelle: Website

Statische Website des Coiffeur-Salons «la nouvelle» (Hair & Beauty, Wangen bei Dübendorf). Ersetzt die WordPress/Elementor-Seite auf https://la-nouvelle.ch/.

Die Inhalte pflegt die Coiffeuse mit einem KI-Agenten auf ihrem Rechner, vorgesehen ist OpenAI Codex. Die Regeln für den Agenten stehen in [AGENTS.md](AGENTS.md), die Anleitung für die Coiffeuse in [MERKBLATT.md](MERKBLATT.md). Das Projekt ist werkzeugneutral; es gibt keine anbieterspezifischen Dateien. GitHub dient nur als Ablage, für die Prüfung und für die Veröffentlichung.

Prototyp: https://meiedomi.github.io/la-nouvelle/

## Technik

- [Eleventy](https://www.11ty.dev/) 3.1.8, Nunjucks-Layouts, Markdown für Fliesstext
- Strukturierte Inhalte als YAML in `_data/`
- Bilder: `@11ty/eleventy-img` (Transform-Plugin), erzeugt WebP und Originalformat in mehreren Breiten aus `bilder/`
- Hosting: GitHub Pages, Build und Deploy per GitHub Actions
- Kein JavaScript im Browser, keine externen Schriften oder Dienste (Systemschriften)
- Layout-Tests mit Playwright (nur Entwicklung und CI, nicht im Browser der Besucher)
- Alle Versionen exakt gepinnt (`package.json`, `package-lock.json`, `.nvmrc`)

## Aufbau

| Pfad | Inhalt | Pflege durch Agent |
|---|---|---|
| `content/` | Seiten als Markdown; URL = Dateiname (`damen.md` → `/damen/`) | ja |
| `_data/` | Salon, Öffnungszeiten, Preise, Team, Menü, Weiterleitungen | ja |
| `bilder/` | Originalbilder (max. 3 MB, Dateinamen `a-z0-9-`) | ja |
| `dateien/` | PDFs zum Herunterladen | ja |
| `_includes/` | Layouts und Bausteine | ja, mit Sorgfalt |
| `assets/` | CSS, Favicon | ja, mit Sorgfalt |
| `scripts/felder.js` | Erlaubte Angaben in Inhaltsdateien | ja, bei neuen Feldern |
| `scripts/pruefen.js` | Validierung der Inhalte, läuft vor jedem Build | nein |
| `scripts/html-pruefen.js` | Prüft die fertigen Seiten (Links, Bilder, Alt-Texte, Titel), läuft nach jedem Build | nein |
| `tests/`, `playwright.config.js` | Layout-Tests auf Handy, Tablet, Desktop | nein |
| `scripts/screenshots.js` | Screenshots für die Vorschau (`vorschau/`) | nein |
| `scripts/vorschau-server.js` | Kleiner Webserver für `_site/` mit Path-Prefix | nein |
| `scripts/bilder-verkleinern.js` | Verkleinert grosse Fotos, bereinigt Dateinamen | nein |
| `eleventy.config.js` | Konfiguration inkl. Path-Prefix, Site-URL, noindex | nein |
| `.github/workflows/` | Build, Tests, Deploy | nein |

Seit dem Entscheid, dass die Coiffeuse auch Gestaltung per KI ändern darf, gibt es keine technische Sperre auf Dateien. Der Schutz liegt in den Prüfungen und Tests (siehe Leitplanken).

## Lokal arbeiten

Voraussetzung: Node.js gemäss `.nvmrc` (26).

```powershell
npm ci
```

```powershell
npx playwright install chromium
```

```powershell
npm run dev
```

Vorschau unter http://localhost:8080/la-nouvelle/.

Weitere Befehle:

- `npm run build`: Inhaltsprüfung, Build nach `_site/`, HTML-Prüfung
- `npm test`: Layout-Tests gegen das bestehende `_site/` (vorher builden; `npm run dev` nicht gleichzeitig laufen lassen, es überschreibt `_site/`)
- `npm run pruefen`: Build und Layout-Tests zusammen
- `npm run screenshots -- [seiten]`: Screenshots Handy/Desktop nach `vorschau/`
- `npm run bilder`: grosse Bilder in `bilder/` verkleinern, Dateinamen bereinigen
- `node scripts/pruefen.js`: nur die Inhaltsprüfung

## Leitplanken

- **Inhaltsprüfung vor dem Build:** `scripts/pruefen.js` (Event `eleventy.before`) prüft unter anderem, dass Preise Zahlen sind, jede Leistung einen Namen hat, jedes referenzierte Bild existiert und einen Alt-Text hat, Menü und Weiterleitungen auf bestehende Seiten zeigen, Layouts existieren. Unbekannte Angaben (Tippfehler in Feldnamen) sind Fehler; erlaubt ist, was in `scripts/felder.js` steht.
- **HTML-Prüfung nach dem Build:** `scripts/html-pruefen.js` (Event `eleventy.after`) prüft die fertigen Seiten: genau eine `h1`, Titel, Alt-Texte, alle internen Links, Bilder und `srcset`-Einträge existieren und tragen den Path-Prefix.
- **Layout-Tests:** `tests/layout.spec.js` öffnet jede Seite auf Handy, Tablet und Desktop und prüft allgemeine Regeln statt Pixeln: kein seitliches Überlaufen, keine leeren oder ungewollt überlappenden Elemente in Grid/Flex, keine verzerrten oder fehlenden Bilder, keine Konsolenfehler, Termin-Knopf im ersten Bildschirm. Gegengeprüft: Der frühere Fehler auf der Teamseite (`<source>` als Grid-Zelle) lässt 9 Tests scheitern.
- **Deploy nur bei grünem Build und grünen Tests:** Sonst bleibt die letzte Version online. Bei Fehlern liegt der Testbericht als Artefakt «testbericht» am Workflow-Lauf.
- **Git als Undo:** kleine, deutsche Commits; rückgängig per `git revert`.

## Weiterleitungen

Die alten WordPress-URLs werden in `_data/redirects.yaml` gepflegt. Daraus erzeugt `content/weiterleitungen.njk` je eine HTML-Seite mit `<meta http-equiv="refresh">` und `<link rel="canonical">` (GitHub Pages kann keine serverseitigen 301). `/?page_id=688` lässt sich statisch nicht umleiten (akzeptiert).

## Go-Live-Checkliste

Vorher die komplette DNS-Zone im Hosttech-Kundenpanel exportieren.

- [ ] Inhalte, offene Punkte und `TODO`s mit dem Salon geklärt
- [ ] `eleventy.config.js`: `pathPrefix: "/"`, `siteUrl: "https://la-nouvelle.ch"`, `noindex: false`
- [ ] Datei `CNAME` mit Inhalt `la-nouvelle.ch` ins Repo-Root und in `eleventy.config.js` als Passthrough-Copy aufnehmen (oder Custom Domain in den Pages-Einstellungen setzen)
- [ ] DNS bei Hosttech (Nameserver `ns1/ns2/ns3.hosttech.ch`):
  - A-Records für `la-nouvelle.ch` auf GitHub Pages: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` (optional AAAA `2606:50c0:8000::153` bis `8003::153`)
  - CNAME `www` → `<github-user-oder-org>.github.io`
  - MX `mail1.hosttech.eu`, `mail2.hosttech.eu`: **nicht ändern**
  - TXT `google-site-verification=…`: behalten
  - TXT SPF: behalten, aber `+a` entfernen → `v=spf1 +mx include:_spf.mail.hostserv.eu ~all` (sonst wären GitHub-Server als Mailabsender erlaubt)
- [ ] In GitHub unter Settings → Pages die Custom Domain prüfen und «Enforce HTTPS» aktivieren (sobald das Zertifikat da ist)
- [ ] Domain in GitHub verifizieren (Settings → Pages → Verified domains), um Domain-Übernahmen zu verhindern
- [ ] Alte URLs testen (z. B. `/herrenfrisuren-2/` → `/damen/`)
- [ ] Alte WordPress-Installation bei Hosttech erst nach erfolgreichem Go-Live abschalten; vorher Backup ziehen

## Übergabe an den Salon

Konten (gemeinsam mit der Coiffeuse):

- [ ] Eigenes GitHub-Konto, **mit Zwei-Faktor-Anmeldung** (Passkey oder Authenticator-App); Wiederherstellungscodes ausdrucken und im Salon ablegen
- [ ] ChatGPT-Konto; welcher Plan genügt, steht unter [Codex mit ChatGPT-Plan](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)

Repo übertragen:

- [ ] Settings → General → Transfer ownership auf ihr Konto; danach prüfen, wer noch Zugriff hat (Settings → Collaborators)
- [ ] Settings → Pages: Quelle «GitHub Actions»; Actions aktiv
- [ ] Pull Requests nur von Mitwirkenden (Settings → General → Pull Requests; per API `pull_request_creation_policy: collaborators_only`)
- [ ] `siteUrl` in `eleventy.config.js` und die Prototyp-Adresse oben in diesem README auf `https://<konto>.github.io` anpassen

Rechner einrichten (Windows, in PowerShell; danach PowerShell neu öffnen):

```powershell
winget install --id Git.Git
```

```powershell
winget install --id OpenJS.NodeJS.LTS
```

```powershell
winget install --id GitHub.cli
```

- [ ] `node --version` zeigt mindestens die Version aus `.nvmrc`
- [ ] Meldet `npm`, dass Skripte deaktiviert sind: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- [ ] Mit **ihrem** GitHub-Konto anmelden: `gh auth login` (GitHub.com, HTTPS, Git-Anmeldung mit Ja bestätigen, im Browser)
- [ ] Name und E-Mail für Git setzen, als E-Mail die noreply-Adresse aus GitHub → Settings → Emails (das Repo ist öffentlich):

```powershell
git config --global user.name "<Name>"
```

```powershell
git config --global user.email "<noreply-Adresse>"
```

Projekt holen, in einen Ordner ausserhalb von OneDrive:

```powershell
gh repo clone <konto>/la-nouvelle "$HOME\la-nouvelle"
```

```powershell
cd "$HOME\la-nouvelle"
```

```powershell
npm ci
```

```powershell
npx playwright install chromium
```

```powershell
npm run pruefen
```

Codex einrichten:

- [ ] [Codex für Windows](https://developers.openai.com/codex/app/windows) installieren und mit dem ChatGPT-Konto anmelden
- [ ] Ordner `la-nouvelle` als Projekt öffnen, Modus «Local»
- [ ] Standard-Berechtigungen belassen, **nicht** «Full access»: So fragt Codex vor Internetzugriffen, also auch vor dem Veröffentlichen

Gemeinsamer Probelauf (siehe [MERKBLATT.md](MERKBLATT.md)):

- [ ] Preis ändern: Codex zeigt Vorher/Nachher und fragt **vor** dem Hochladen
- [ ] Farbe ändern: Codex zeigt Bilder für Handy und Desktop
- [ ] Foto in `bilder/` legen und einbauen lassen
- [ ] «Mach die letzte Änderung rückgängig» üben
- [ ] Verknüpfung zum Ordner `bilder` auf den Desktop legen, Merkblatt ausdrucken

## Offene Punkte

- **Bild- und Textrechte:** Gehören Texte und Bilder der bisherigen Seite dem Salon oder dem Webdesigner (Valentino Prizzi)? Für den Prototyp übernommen. Die Trend- und Magazinbilder (Damen, Herren, La Biosthétique «Salon Beauté») stammen vermutlich aus Stock- bzw. Herstellerquellen; Nutzungsrechte klären.
- **Design und Farbwelt:** mit der Coiffeuse an der Demo klären. Farben aktuell aus der bestehenden Seite übernommen (Salbei `#79847E`, Sand `#DAD6CB`, Creme `#F4EEEB`, Terrakotta `#C18673`); Schrift: Systemschriften statt Times/Arial.
- **Domain-Registrar:** vermutlich Hosttech, auf nic.ch prüfen.
- **Impressum:** Firmenname/Rechtsform prüfen (Startseite nennt neu «Sylvia Oberholzer & Cristina Wespi KLG», Impressum noch «Coiffure la nouvelle Oberholzer»).
- **Datenschutzerklärung:** an die neue Website anpassen und prüfen lassen (Hosting GitHub/USA, Abschnitte zu Google/Meta/WhatsApp entfernt, vip-agenda).
- **Öffnungszeiten:** wie auf der alten Seite übernommen (Mo 08.30–19.00, Di–Fr 08.30–18.30, Sa geschlossen); mit dem Salon bestätigen.
- **Team:** Übernommen sind nur die sichtbaren Personen (Sylvia Oberholzer, Cristina Wespi). Auf der alten Seite sind zusätzlich ausgeblendet: der Abschnitt zu Marisa Patuto und das Menü mit «Sandra Gübeli» (`/?page_id=688`). Mit dem Salon bestätigen.
- **Kleine Korrekturen gegenüber der alten Seite:** offensichtliche Tippfehler korrigiert (z. B. «Kontuen», «Jare», «Spacial», «Ballayage», «Kammstränen», «Dray Cut»).
- **Salon-Account bei GitHub** (mit 2FA) und Übertragung des Repos.
