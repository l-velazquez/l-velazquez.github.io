# Updating the portfolio

Edit `projects.json` and run `node scripts/build-projects.mjs` from the repository root. No npm install is needed. Include the regenerated HTML with your changes. GitHub Pages serves the files directly.

- Array order controls both listings. Use a unique lowercase ID and keep existing IDs stable for links.
- Use `apps`, `data`, `web`, `systems`, or `hardware` for the category.
- Set `featured` to `wide` or `standard` for the homepage. Omit it for catalog-only projects.
- Use the GitHub repository name under l-velazquez for `repo`. Add an optional HTTPS `live` URL for a demo.
- Supply English and Spanish descriptions and details. Titles can be a single product name or a pair of translations.
- Store new previews in `images/projects/`. A landscape WebP around 1360 × 884 works well. The azul-code preview is a demo-data screenshot of the app, framed as a macOS window. The clock and API previews are illustrations.
