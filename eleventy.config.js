import { HtmlBasePlugin } from "@11ty/eleventy";
import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import { load as yamlLaden } from "js-yaml";
import { pruefen } from "./scripts/pruefen.js";
import { htmlPruefen } from "./scripts/html-pruefen.js";

// Einstellungen für Prototyp und Go-Live.
// Beim Go-Live: pathPrefix "/", siteUrl "https://la-nouvelle.ch", noindex false.
export const EINSTELLUNGEN = {
  pathPrefix: "/la-nouvelle/",
  siteUrl: "https://meiedomi.github.io",
  noindex: true,
};

export default function (eleventyConfig) {
  // Strukturierte Inhalte liegen als YAML in _data/
  eleventyConfig.addDataExtension("yaml", (inhalt) => yamlLaden(inhalt));
  eleventyConfig.addGlobalData("einstellungen", EINSTELLUNGEN);

  // Inhalte vor jedem Build prüfen; bei Fehlern bricht der Build ab
  eleventyConfig.on("eleventy.before", () => pruefen());
  // Fertige Seiten prüfen: Links, Bilder, Titel
  eleventyConfig.on("eleventy.after", ({ directories }) =>
    htmlPruefen(directories.output, EINSTELLUNGEN.pathPrefix),
  );

  // Bilder aus bilder/ automatisch verkleinern und als WebP ausliefern
  eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
    formats: ["webp", "auto"],
    widths: [480, 960, 1600],
    urlPath: "/img/",
    outputDir: "_site/img/",
    failOnError: true,
    htmlOptions: {
      imgAttributes: {
        loading: "lazy",
        decoding: "async",
        sizes: "(min-width: 70rem) 70rem, 100vw",
      },
    },
  });

  // Path-Prefix für alle Links und Bild-URLs
  eleventyConfig.addPlugin(HtmlBasePlugin);

  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("dateien");
  eleventyConfig.addWatchTarget("assets/");
  eleventyConfig.addWatchTarget("bilder/");

  for (const datei of ["README.md", "AGENTS.md", "MERKBLATT.md", "HANDOFF.md", "tests/**", "test-results/**", "playwright-report/**", "vorschau/**"]) {
    eleventyConfig.ignores.add(datei);
  }

  // Preis als «CHF 64» bzw. «CHF 6.50» (geschütztes Leerzeichen: bricht nie um)
  eleventyConfig.addFilter("chf", (betrag) =>
    Number.isInteger(betrag) ? `CHF\u00a0${betrag}` : `CHF\u00a0${betrag.toFixed(2)}`,
  );
  eleventyConfig.addFilter("jahr", () => new Date().getFullYear());

  return {
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    templateFormats: ["md", "njk"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    pathPrefix: EINSTELLUNGEN.pathPrefix,
  };
}
