// Prüft die fertig erstellten Seiten in _site/: Jede Seite hat einen Titel
// und genau eine Hauptüberschrift, jeder interne Link und jedes Bild führt
// zu einer vorhandenen Datei, jedes Bild hat eine Beschreibung (alt).
// Läuft nach jedem Build. Findet es Fehler, bricht der Build ab.

import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

function alleHtml(ordner) {
  const liste = [];
  for (const name of readdirSync(ordner)) {
    const pfad = join(ordner, name);
    if (statSync(pfad).isDirectory()) liste.push(...alleHtml(pfad));
    else if (name.endsWith(".html")) liste.push(pfad);
  }
  return liste;
}

export function htmlPruefen(ausgabe, prefix) {
  const fehler = [];
  const vorhanden = (url) => {
    const pfad = decodeURIComponent(url.split(/[?#]/)[0].slice(prefix.length));
    const datei = join(ausgabe, pfad);
    return existsSync(pfad.endsWith("/") || pfad === "" ? join(datei, "index.html") : datei);
  };

  for (const datei of alleHtml(ausgabe)) {
    const html = readFileSync(datei, "utf8");
    const seite = "/" + relative(ausgabe, datei).split(sep).join("/");
    const melde = (text) => fehler.push(`${seite}: ${text}`);
    const istWeiterleitung = /http-equiv="refresh"/.test(html);

    if (!/<title>[^<]+<\/title>/.test(html)) melde("Die Seite hat keinen Titel.");
    if (!istWeiterleitung) {
      const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
      if (h1 !== 1) melde(`Die Seite hat ${h1} Hauptüberschriften (h1), richtig ist genau eine.`);
    }

    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      const alt = tag.match(/\salt="([^"]*)"/);
      if (!alt || alt[1].trim() === "") melde(`Ein Bild hat keine Beschreibung (alt): ${tag.slice(0, 120)}`);
    }

    const urls = [];
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) urls.push(url);
    for (const [, liste] of html.matchAll(/\ssrcset="([^"]+)"/g)) {
      for (const teil of liste.split(",")) urls.push(teil.trim().split(/\s+/)[0]);
    }
    for (const [, url] of html.matchAll(/http-equiv="refresh" content="\d+;\s*url=([^"]+)"/g)) urls.push(url);

    for (const url of urls) {
      if (!url.startsWith("/") || url.startsWith("//")) continue;
      if (url.includes("/.11ty/")) continue; // Bilder der lokalen Vorschau, werden bei Bedarf erzeugt
      if (!url.startsWith(prefix)) {
        melde(`Der Link «${url}» funktioniert online nicht (Adresse muss mit ${prefix} beginnen).`);
      } else if (!vorhanden(url)) {
        melde(`Der Link oder das Bild «${url}» führt ins Leere.`);
      }
    }
  }

  if (fehler.length > 0) {
    throw new Error(
      ["", "Die Website wurde NICHT veröffentlicht. Bitte diese Punkte korrigieren:", ...[...new Set(fehler)].map((f) => `  - ${f}`), ""].join("\n"),
    );
  }
}
