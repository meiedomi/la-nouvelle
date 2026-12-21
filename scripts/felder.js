// Erlaubte Angaben in den Inhaltsdateien. Die Prüfung meldet jede andere
// Angabe als Fehler, damit Tippfehler (z. B. «bildalt» statt «bild_alt»)
// nicht unbemerkt bleiben.
//
// Wer im Layout eine neue Angabe einführt, ergänzt sie hier.
// Schreibweise: Name: true = beliebiger Wert, { ... } = Unterangaben,
// [ { ... } ] = Liste mit Einträgen dieses Aufbaus.

const BILD = { bild: true, alt: true };

export const FELDER = {
  "_data/salon.yaml": {
    name: true,
    zusatz: true,
    slogan: true,
    adresse: { strasse: true, plz: true, ort: true },
    telefon: true,
    telefon_link: true,
    email: true,
    termin_url: true,
    instagram: true,
    facebook: true,
  },
  "_data/oeffnungszeiten.yaml": [{ tage: true, zeit: true }],
  "_data/preise.yaml": [
    {
      kategorie: true,
      hinweis: true,
      leistungen: [
        {
          name: true,
          beschreibung: true,
          hinweis: true,
          preise: [{ betrag: true, variante: true, ab: true }],
        },
      ],
    },
  ],
  "_data/team.yaml": [
    { name: true, titel: true, text: true, punkte: true, bild: true, bild_alt: true },
  ],
  "_data/navigation.yaml": [{ titel: true, url: true }],
  "_data/redirects.yaml": [{ von: true, nach: true }],

  // Kopf jeder Seite in content/*.md
  seite: {
    title: true,
    untertitel: true,
    description: true,
    layout: true,
    permalink: true,
    eleventyComputed: true,
    eleventyExcludeFromCollections: true,
    hero: BILD,
    galerie: [BILD],
    kacheln: [{ ...BILD, titel: true }],
    banner: [{ ...BILD, titel: true, text: true, knopf_text: true, knopf_link: true }],
    knopf: { text: true, link: true },
  },
};
