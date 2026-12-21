// Gemeinsame Einstellungen für alle Seiten in content/.
// Die Adresse einer Seite ergibt sich aus dem Dateinamen: damen.md wird zu /damen/.
export default {
  layout: "seite.njk",
  eleventyComputed: {
    permalink: (data) => {
      const name = data.page.fileSlug;
      return data.page.filePathStem === "/content/index" ? "/" : `/${name}/`;
    },
  },
};
