# Updating the portfolio

Edit `projects.json` and run `node scripts/build-projects.mjs` from the repository root. No npm install is needed. Include the regenerated HTML with your changes. GitHub Pages serves the files directly.

- Array order controls both listings. Use a unique lowercase ID and keep existing IDs stable for links.
- Use `apps`, `data`, `web`, `systems`, or `hardware` for the category.
- Set `featured` to `wide` or `standard` for the homepage. Omit it for catalog-only projects.
- Use the GitHub repository name under l-velazquez for `repo`. Add an optional HTTPS `live` URL for a demo.
- Supply English and Spanish descriptions and details. Titles can be a single product name or a pair of translations.
- Store new previews in `images/projects/`. A landscape WebP around 1360 × 884 works well. The azul-code preview is a demo-data screenshot of the app, framed as a macOS window. The clock and API previews are illustrations.

For a university case study, provide a bilingual `role` line with campus, role and dates instead of an image and repository. These entries appear in the catalog only. Wide projects show their technical details directly in the catalog.

The catalog build also regenerates the Spanish pages in `es/` and the language metadata. After changing only page text, run `node scripts/build-locales.mjs`. Edit the root HTML and its `data-es` attributes, then include the generated pages. Keep translated text on elements without child markup.

For a public campus project, add both `live` and `image` to the role entry. The Certificaciones del RCM preview comes from https://certificaciones.rcm.upr.edu/static/catalog/social-preview.png.
