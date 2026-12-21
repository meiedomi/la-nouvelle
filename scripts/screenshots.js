// Erstellt Bildschirmfotos der fertigen Website für Handy und Desktop,
// damit man Änderungen vor dem Veröffentlichen anschauen kann.
// Voraussetzung: «npm run build».
// Aufruf: npm run screenshots                (alle Seiten)
//         npm run screenshots -- preise team (nur diese Seiten)
// Die Bilder landen im Ordner vorschau/.

import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { EINSTELLUNGEN } from "../eleventy.config.js";

const PORT = 4174;
const BASIS = `http://localhost:${PORT}${EINSTELLUNGEN.pathPrefix}`;
const ZIEL = join(import.meta.dirname, "..", "vorschau");
const ALLE = ["", "damen", "herren", "haarpflege-specials", "preise", "la-biosthetique", "team", "beratung", "impressum", "datenschutz"];
const GROESSEN = { handy: { width: 390, height: 844 }, desktop: { width: 1280, height: 800 } };

const seiten = process.argv.slice(2).length ? process.argv.slice(2) : ALLE;

const server = spawn(process.execPath, [join(import.meta.dirname, "vorschau-server.js"), String(PORT)], { stdio: "ignore" });
await new Promise((ok) => setTimeout(ok, 800));

rmSync(ZIEL, { recursive: true, force: true });
mkdirSync(ZIEL, { recursive: true });

const browser = await chromium.launch();
try {
  for (const [geraet, viewport] of Object.entries(GROESSEN)) {
    const page = await browser.newPage({ viewport });
    for (const seite of seiten) {
      const pfad = seite.replace(/^\/|\/$/g, "");
      await page.goto(BASIS + (pfad ? `${pfad}/` : ""));
      await page.evaluate(() => document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager")));
      await page.waitForFunction(() => [...document.images].every((i) => i.complete));
      const datei = join(ZIEL, `${pfad || "startseite"}-${geraet}.png`);
      await page.screenshot({ path: datei, fullPage: true });
      console.log(datei);
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
