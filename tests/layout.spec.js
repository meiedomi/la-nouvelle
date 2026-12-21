// Layout-Tests: Jede Seite wird auf Handy, Tablet und Desktop geöffnet und auf
// allgemeine Regeln geprüft. Die Regeln beschreiben keine Pixel, sondern was
// nie passieren darf; sie gelten deshalb auch nach gewollten Designänderungen.
//
// WICHTIG für KI-Agenten: Schlägt ein Test fehl, den Fehler auf der Website
// beheben, nie den Test abschwächen oder löschen. Im Zweifel nachfragen.

import { test, expect } from "@playwright/test";
import { readdirSync, statSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const AUSGABE = join(import.meta.dirname, "..", "_site");

// Alle Seiten aus _site/, ohne Weiterleitungen
function seiten() {
  const liste = [];
  (function durchsuche(ordner) {
    for (const name of readdirSync(ordner)) {
      const pfad = join(ordner, name);
      if (statSync(pfad).isDirectory()) durchsuche(pfad);
      else if (name.endsWith(".html") && !/http-equiv="refresh"/.test(readFileSync(pfad, "utf8"))) {
        liste.push(relative(AUSGABE, pfad).split(sep).join("/").replace(/index\.html$/, ""));
      }
    }
  })(AUSGABE);
  return liste.sort();
}

// Läuft im Browser: sucht Elemente in Rastern und Reihen (Grid/Flex), die leer
// sind oder sich ungewollt überlappen, und verzerrte Bilder.
function layoutProbleme() {
  const probleme = [];
  const name = (el) =>
    el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "");
  const sichtbar = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";

  const kinder = (el) =>
    [...el.children].flatMap((k) => (getComputedStyle(k).display === "contents" ? kinder(k) : [k]));

  for (const el of document.querySelectorAll("body *")) {
    const stil = getComputedStyle(el);
    if (!/(grid|flex)/.test(stil.display) || !sichtbar(el)) continue;

    const imFluss = kinder(el).filter((k) => {
      const s = getComputedStyle(k);
      return s.display !== "none" && !["absolute", "fixed"].includes(s.position);
    });

    for (const k of imFluss) {
      const r = k.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) {
        probleme.push(`Leeres Element «${name(k)}» belegt Platz in «${name(el)}» (${Math.round(r.width)}×${Math.round(r.height)} px).`);
      }
    }

    for (let i = 0; i < imFluss.length; i++) {
      for (let j = i + 1; j < imFluss.length; j++) {
        const a = imFluss[i], b = imFluss[j];
        const sa = getComputedStyle(a), sb = getComputedStyle(b);
        // Gewollt übereinander (z. B. Text auf Bild): gleiche, ausdrücklich gesetzte Rasterposition
        const gewollt =
          sa.gridRowStart !== "auto" && sa.gridRowStart === sb.gridRowStart && sa.gridColumnStart === sb.gridColumnStart;
        if (gewollt) continue;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const x = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const y = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (x > 2 && y > 2) probleme.push(`«${name(a)}» und «${name(b)}» überlappen sich in «${name(el)}».`);
      }
    }
  }

  for (const img of document.images) {
    if (!sichtbar(img) || !img.naturalWidth) continue;
    const fit = getComputedStyle(img).objectFit;
    if (fit === "cover" || fit === "contain") continue;
    const r = img.getBoundingClientRect();
    const soll = img.naturalWidth / img.naturalHeight, ist = r.width / r.height;
    if (Math.abs(ist / soll - 1) > 0.05) probleme.push(`Das Bild «${img.alt}» ist verzerrt dargestellt.`);
  }

  return [...new Set(probleme)];
}

for (const seite of seiten()) {
  test(`Seite /${seite}`, async ({ page }) => {
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(`Skriptfehler: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && fehler.push(`Konsole: ${m.text()}`));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.url().startsWith("http://localhost") && !r.url().endsWith("/404.html")) {
        fehler.push(`Datei fehlt (${r.status()}): ${r.url()}`);
      }
    });

    await page.goto(seite);

    // Alle Bilder sofort laden (sonst laden sie erst beim Scrollen)
    await page.evaluate(() => document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager")));
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 });

    const kaputteBilder = await page.evaluate(() =>
      [...document.images].filter((i) => i.naturalWidth === 0).map((i) => i.currentSrc || i.src),
    );
    expect.soft(kaputteBilder, "Bilder, die nicht laden").toEqual([]);

    const ueberbreite = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect.soft(ueberbreite, "Seite ist breiter als der Bildschirm (seitliches Scrollen)").toBeLessThanOrEqual(1);

    expect.soft(await page.evaluate(layoutProbleme), "Layout-Probleme").toEqual([]);

    await expect
      .soft(page.getByRole("link", { name: "Termin vereinbaren" }).first(), "Termin-Knopf oben sichtbar")
      .toBeInViewport();

    expect.soft(fehler, "Fehler beim Laden").toEqual([]);
  });
}
