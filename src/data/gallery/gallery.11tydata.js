const fs   = require("fs");
const path = require("path");

const IMAGES_DIR = "images/gallery";

// Photos for a post live in images/gallery/<name of its .md file>/, in filename
// order; the first is the cover. An `images` list in the front matter overrides this.
function folderImages(inputPath) {
  const dir = `${IMAGES_DIR}/${path.basename(inputPath, ".md")}`;
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => /^[^.].*\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map(f => `${dir}/${f}`);
}

// Each post gets its own page at /gallery/<file name>/, rendered by _includes/gallery-post.njk.
module.exports = {
  layout: "gallery-post.njk",
  eleventyComputed: {
    permalink: data => `/gallery/${data.page.fileSlug}/`,
    images:    data => data.images && data.images.length ? data.images : folderImages(data.page.inputPath),
  },
};
