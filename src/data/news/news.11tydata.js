// Each news item gets its own page at /news/<file name>/, rendered by _includes/news-post.njk.
module.exports = {
  layout: "news-post.njk",
  eleventyComputed: {
    permalink: data => `/news/${data.page.fileSlug}/`,
  },
};
