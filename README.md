# TuneLayer site

Home page, a Try page with a working demo, and support, privacy and terms pages for TuneLayer. Plain HTML without a build step.

- Served by Vercel (tunelayer-site.vercel.app) and by GitHub Pages (soykot2910.github.io/tunelayer-site). The app links to
  the GitHub Pages addresses of privacy and terms, and the 1.0 listing to those and support, so keep those file names and keep links between pages relative.
- `site.css` is shared. `demo.css`, `demo.js` and `samples.js` belong to the phone demo on `index.html` and `try.html`.
- `try.html#clean`, `#cut`, `#song` and `#several` open one sample directly. Don't give an element one of those ids.
- The four `remove-*.html` guides answer what people type into Google (why these: `docs/ASO-SEO.md` in the TuneLayer repository).
  They describe only what the live App Store version does. A new page also goes into `sitemap.xml` and every footer.
- `samples/` and `samples.js` are written by `zsh tools/run.sh`. Change the recordings there.
- `assets/app-*.webp` are the app's App Store captures. The header and footer are repeated in every page: change them together.
- Prices are in `index.html`; they must match App Store Connect.
