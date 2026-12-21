// Kleiner Webserver für die fertige Website in _site/, so wie sie online
// erscheint (inklusive Path-Prefix). Wird von den Layout-Tests und für
// Screenshots verwendet. Aufruf: node scripts/vorschau-server.js [port]

import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { EINSTELLUNGEN } from "../eleventy.config.js";

const AUSGABE = join(import.meta.dirname, "..", "_site");
const PREFIX = EINSTELLUNGEN.pathPrefix;
const PORT = Number(process.argv[2] ?? 4173);

const TYPEN = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

async function sende(antwort, datei, status = 200) {
  const inhalt = await readFile(datei);
  antwort.writeHead(status, { "content-type": TYPEN[extname(datei)] ?? "application/octet-stream" });
  antwort.end(inhalt);
}

createServer(async (anfrage, antwort) => {
  const pfad = decodeURIComponent(new URL(anfrage.url, "http://x").pathname);
  if (!pfad.startsWith(PREFIX)) {
    antwort.writeHead(302, { location: PREFIX });
    return antwort.end();
  }
  let datei = normalize(join(AUSGABE, pfad.slice(PREFIX.length)));
  if (!datei.startsWith(AUSGABE)) {
    antwort.writeHead(403);
    return antwort.end();
  }
  try {
    if ((await stat(datei)).isDirectory()) datei = join(datei, "index.html");
    await sende(antwort, datei);
  } catch {
    await sende(antwort, join(AUSGABE, "404.html"), 404).catch(() => {
      antwort.writeHead(404);
      antwort.end();
    });
  }
}).listen(PORT, () => console.log(`Vorschau: http://localhost:${PORT}${PREFIX}`));
