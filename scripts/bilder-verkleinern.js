// Verkleinert grosse Fotos im Ordner bilder/, damit das Projekt schlank bleibt.
// Die Website erzeugt beim Build ohnehin passende Grössen; hier geht es nur
// darum, keine 10-MB-Handyfotos zu speichern.
// Aufruf: npm run bilder

import { readdirSync, statSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { join, dirname, extname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

sharp.cache(false);
const BILDER = join(dirname(fileURLToPath(import.meta.url)), "..", "bilder");
const MAX_BREITE = 2400;
const MAX_BYTES = 1.5 * 1024 * 1024;

// Dateinamen vereinfachen: «Foto Anna (1).JPG» wird zu «foto-anna-1.jpg»
function sauber(name) {
  const ext = extname(name).toLowerCase().replace(".jpeg", ".jpg");
  const rumpf = basename(name, extname(name))
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return `${rumpf || "bild"}${ext}`;
}

let geaendert = 0;
for (const name of readdirSync(BILDER)) {
  if (!/\.(jpe?g|png|webp|heic)$/i.test(name)) continue;
  let datei = join(BILDER, name);

  const neuerName = sauber(name).replace(/\.heic$/, ".jpg");
  if (neuerName !== name) {
    const ziel = join(BILDER, neuerName);
    if (/\.heic$/i.test(name)) {
      await sharp(datei).rotate().jpeg({ quality: 82, mozjpeg: true }).toFile(ziel);
      unlinkSync(datei);
    } else {
      renameSync(datei, ziel);
    }
    console.log(`umbenannt: ${name} -> ${neuerName}`);
    datei = ziel;
    geaendert++;
  }

  const meta = await sharp(datei).metadata();
  if (statSync(datei).size <= MAX_BYTES && (meta.width ?? 0) <= MAX_BREITE) continue;

  let bild = sharp(datei).rotate().resize({ width: MAX_BREITE, withoutEnlargement: true });
  if (meta.format === "png") bild = bild.png({ compressionLevel: 9, palette: true });
  else if (meta.format === "webp") bild = bild.webp({ quality: 82 });
  else bild = bild.jpeg({ quality: 82, mozjpeg: true });

  const puffer = await bild.toBuffer();
  writeFileSync(datei, puffer);
  console.log(`verkleinert: ${basename(datei)} (${(puffer.length / 1024).toFixed(0)} KB)`);
  geaendert++;
}

console.log(geaendert ? `${geaendert} Bild(er) angepasst.` : "Alle Bilder sind bereits in Ordnung.");
