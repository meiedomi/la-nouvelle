// Prüft die Inhalte vor jedem Build. Findet es Fehler, bricht der Build ab
// und die bisherige Website bleibt online.
// Aufruf von Hand: npm run pruefen

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { load as yamlLaden } from "js-yaml";
import { FELDER } from "./felder.js";

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), "..");
const BILDER = join(WURZEL, "bilder");
const MAX_BILD_MB = 3;

export function pruefen() {
  const fehler = [];
  const melde = (datei, text) => fehler.push(`${datei}: ${text}`);

  const istText = (w) => typeof w === "string" && w.trim() !== "";
  const istListe = (w) => Array.isArray(w) && w.length > 0;

  // Meldet Angaben, die im Aufbau (scripts/felder.js) nicht vorkommen
  function felder(datei, wert, aufbau, wo = "") {
    if (aufbau === true || wert === null || wert === undefined) return;
    if (Array.isArray(aufbau)) {
      if (Array.isArray(wert)) wert.forEach((w, i) => felder(datei, w, aufbau[0], `${wo}Eintrag ${i + 1}, `));
      return;
    }
    if (typeof wert !== "object" || Array.isArray(wert)) return;
    for (const [schluessel, inhalt] of Object.entries(wert)) {
      if (!(schluessel in aufbau)) {
        melde(datei, `${wo}unbekannte Angabe «${schluessel}». Vielleicht ein Tippfehler? Erlaubt sind: ${Object.keys(aufbau).join(", ")}.`);
      } else {
        felder(datei, inhalt, aufbau[schluessel], `${wo}${schluessel}: `);
      }
    }
  }

  function yaml(datei) {
    try {
      const wert = yamlLaden(readFileSync(join(WURZEL, datei), "utf8"));
      if (FELDER[datei]) felder(datei, wert, FELDER[datei]);
      return wert;
    } catch (e) {
      melde(datei, `Die Datei kann nicht gelesen werden. Meist fehlt ein Leerzeichen, ein Doppelpunkt oder die Einrückung stimmt nicht.\n  ${e.message.split("\n")[0]}`);
      return undefined;
    }
  }

  function bild(datei, name, alt, wo) {
    if (!istText(name)) return melde(datei, `${wo}: Es fehlt der Dateiname des Bildes.`);
    if (!existsSync(join(BILDER, name))) melde(datei, `${wo}: Das Bild «${name}» gibt es im Ordner bilder/ nicht.`);
    if (alt !== undefined && !istText(alt)) melde(datei, `${wo}: Zum Bild «${name}» fehlt eine kurze Beschreibung (alt).`);
  }

  // Bilder-Ordner: Dateinamen und Grösse
  for (const name of readdirSync(BILDER)) {
    if (!/^[a-z0-9][a-z0-9-]*\.(jpe?g|png|webp)$/.test(name)) {
      melde(`bilder/${name}`, "Ungültiger Dateiname. Erlaubt sind nur Kleinbuchstaben, Ziffern und Bindestriche, Endung .jpg, .png oder .webp (z. B. team-anna.jpg).");
    }
    const mb = statSync(join(BILDER, name)).size / 1024 / 1024;
    if (mb > MAX_BILD_MB) {
      melde(`bilder/${name}`, `Das Bild ist ${mb.toFixed(1)} MB gross (höchstens ${MAX_BILD_MB} MB). Bitte zuerst «npm run bilder» ausführen.`);
    }
  }

  // Salon
  const salon = yaml("_data/salon.yaml");
  if (salon) {
    for (const feld of ["name", "telefon", "telefon_link", "email", "termin_url", "slogan"]) {
      if (!istText(salon[feld])) melde("_data/salon.yaml", `Die Angabe «${feld}» fehlt.`);
    }
    if (!istText(salon.adresse?.strasse) || !istText(String(salon.adresse?.plz ?? "")) || !istText(salon.adresse?.ort)) {
      melde("_data/salon.yaml", "Die Adresse ist unvollständig (strasse, plz, ort).");
    }
    if (istText(salon.telefon_link) && !/^\+41\d{9}$/.test(salon.telefon_link)) {
      melde("_data/salon.yaml", "«telefon_link» muss so aussehen: \"+41434955000\" (mit +41, ohne Leerzeichen).");
    }
    if (istText(salon.email) && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(salon.email)) {
      melde("_data/salon.yaml", `«${salon.email}» ist keine gültige E-Mail-Adresse.`);
    }
    for (const feld of ["termin_url", "instagram", "facebook"]) {
      if (salon[feld] !== undefined && !/^https:\/\//.test(salon[feld])) melde("_data/salon.yaml", `«${feld}» muss mit https:// beginnen.`);
    }
  }

  // Öffnungszeiten
  const zeiten = yaml("_data/oeffnungszeiten.yaml");
  if (zeiten !== undefined) {
    if (!istListe(zeiten)) melde("_data/oeffnungszeiten.yaml", "Es sind keine Öffnungszeiten eingetragen.");
    else zeiten.forEach((z, i) => {
      if (!istText(z?.tage) || !istText(String(z?.zeit ?? ""))) melde("_data/oeffnungszeiten.yaml", `Eintrag ${i + 1}: «tage» und «zeit» müssen ausgefüllt sein.`);
    });
  }

  // Preise
  const preise = yaml("_data/preise.yaml");
  if (preise !== undefined) {
    if (!istListe(preise)) melde("_data/preise.yaml", "Die Preisliste ist leer.");
    else preise.forEach((kat, i) => {
      const k = istText(kat?.kategorie) ? kat.kategorie : `Kategorie ${i + 1}`;
      if (!istText(kat?.kategorie)) melde("_data/preise.yaml", `${k}: Die Überschrift («kategorie») fehlt.`);
      if (!istListe(kat?.leistungen)) return melde("_data/preise.yaml", `${k}: Es sind keine Leistungen eingetragen.`);
      kat.leistungen.forEach((l, j) => {
        const n = istText(l?.name) ? `«${l.name}»` : `Leistung ${j + 1}`;
        if (!istText(l?.name)) melde("_data/preise.yaml", `${k}, ${n}: Der Name der Leistung fehlt.`);
        if (l?.preise === undefined && !istText(l?.hinweis)) {
          melde("_data/preise.yaml", `${k}, ${n}: Es braucht einen Preis oder einen Hinweis (z. B. «nach Aufwand»).`);
        }
        if (l?.preise !== undefined) {
          if (!istListe(l.preise)) return melde("_data/preise.yaml", `${k}, ${n}: «preise» ist leer.`);
          l.preise.forEach((p) => {
            if (typeof p?.betrag !== "number" || !Number.isFinite(p.betrag) || p.betrag < 0) {
              melde("_data/preise.yaml", `${k}, ${n}: Der Preis «${p?.betrag}» ist keine Zahl. Bitte nur die Zahl eintragen, z. B. 64 oder 6.50 (ohne CHF, ohne «.-»).`);
            }
            if (p?.ab !== undefined && typeof p.ab !== "boolean") {
              melde("_data/preise.yaml", `${k}, ${n}: Bei «ab» bitte nur true eintragen oder die Zeile weglassen.`);
            }
          });
        }
      });
    });
  }

  // Team
  const team = yaml("_data/team.yaml");
  if (team !== undefined) {
    if (!istListe(team)) melde("_data/team.yaml", "Es ist niemand eingetragen.");
    else team.forEach((p, i) => {
      const n = istText(p?.name) ? p.name : `Person ${i + 1}`;
      if (!istText(p?.name)) melde("_data/team.yaml", `${n}: Der Name fehlt.`);
      if (!istText(p?.titel)) melde("_data/team.yaml", `${n}: Der Titel fehlt.`);
      if (p?.punkte !== undefined && !istListe(p.punkte)) melde("_data/team.yaml", `${n}: «punkte» muss eine Liste sein.`);
      bild("_data/team.yaml", p?.bild, p?.bild_alt ?? "", n);
    });
  }

  // Navigation
  const navigation = yaml("_data/navigation.yaml");
  const seiten = new Set(["/"]);
  for (const name of readdirSync(join(WURZEL, "content"))) {
    if (name.endsWith(".md") && name !== "index.md") seiten.add(`/${name.slice(0, -3)}/`);
  }
  if (navigation !== undefined) {
    if (!istListe(navigation)) melde("_data/navigation.yaml", "Das Menü ist leer.");
    else navigation.forEach((p, i) => {
      if (!istText(p?.titel)) melde("_data/navigation.yaml", `Menüpunkt ${i + 1}: Der Titel fehlt.`);
      if (!seiten.has(p?.url)) melde("_data/navigation.yaml", `Menüpunkt «${p?.titel}»: Die Seite «${p?.url}» gibt es nicht.`);
    });
  }

  // Weiterleitungen
  const redirects = yaml("_data/redirects.yaml");
  if (redirects !== undefined) {
    (redirects ?? []).forEach((r, i) => {
      if (!/^\/.+\/$/.test(r?.von ?? "")) melde("_data/redirects.yaml", `Eintrag ${i + 1}: «von» muss mit / beginnen und enden.`);
      if (!seiten.has(r?.nach)) melde("_data/redirects.yaml", `Eintrag ${i + 1}: Die Zielseite «${r?.nach}» gibt es nicht.`);
      if (seiten.has(r?.von)) melde("_data/redirects.yaml", `Eintrag ${i + 1}: «${r?.von}» ist eine bestehende Seite und kann nicht umgeleitet werden.`);
    });
  }

  // Seiten in content/
  for (const name of readdirSync(join(WURZEL, "content")).filter((n) => n.endsWith(".md"))) {
    const datei = `content/${name}`;
    const roh = readFileSync(join(WURZEL, datei), "utf8");
    const teile = roh.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!teile) { melde(datei, "Der Kopf der Seite (zwischen den beiden --- Zeilen) fehlt."); continue; }
    let kopf;
    try {
      kopf = yamlLaden(teile[1]) ?? {};
    } catch (e) {
      melde(datei, `Der Kopf der Seite kann nicht gelesen werden.\n  ${e.message.split("\n")[0]}`);
      continue;
    }
    felder(datei, kopf, FELDER.seite, "Kopf: ");
    if (!istText(kopf.title)) melde(datei, "Der Seitentitel («title») fehlt.");
    if (kopf.layout !== undefined && kopf.layout !== false && !existsSync(join(WURZEL, "_includes", String(kopf.layout)))) {
      melde(datei, `Das Layout «${kopf.layout}» gibt es im Ordner _includes/ nicht.`);
    }
    if (kopf.hero) bild(datei, kopf.hero.bild, kopf.hero.alt, "Titelbild");
    for (const feld of ["galerie", "kacheln", "banner"]) {
      if (kopf[feld] === undefined) continue;
      if (!istListe(kopf[feld])) { melde(datei, `«${feld}» muss eine Liste sein.`); continue; }
      kopf[feld].forEach((b, i) => bild(datei, b?.bild, b?.alt, `${feld} ${i + 1}`));
    }
    for (const b of kopf.banner ?? []) {
      if (!istText(b?.titel)) melde(datei, "Ein Banner hat keinen Titel.");
      if (b?.knopf_text && !istText(b?.knopf_link)) melde(datei, `Banner «${b.titel}»: Der Knopf hat keinen Link.`);
    }
    for (const [, alt, pfad] of teile[2].matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)) {
      if (!pfad.startsWith("/bilder/")) { melde(datei, `Das Bild «${pfad}» muss im Ordner bilder/ liegen und mit /bilder/ angegeben werden.`); continue; }
      bild(datei, pfad.slice("/bilder/".length), alt, "Bild im Text");
    }
  }

  if (fehler.length > 0) {
    const meldung = [
      "",
      "Die Website wurde NICHT erstellt. Bitte diese Punkte korrigieren:",
      ...fehler.map((f) => `  - ${f}`),
      "",
    ].join("\n");
    throw new Error(meldung);
  }
  return true;
}

// Direkter Aufruf: node scripts/pruefen.js
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    pruefen();
    console.log("Alles in Ordnung.");
  } catch (e) {
    console.error(e.message);
    process.exit(1);
  }
}
