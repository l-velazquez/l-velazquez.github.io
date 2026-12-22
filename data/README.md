# Updating the portfolio

Edit `projects.json` and run `node scripts/build-projects.mjs` from the repository root. No npm install is needed. Include the regenerated HTML with your changes. GitHub Pages serves the files directly.

- The catalog is grouped by year, and array order breaks ties. Use a unique lowercase ID and keep existing IDs stable for links.
- Use `apps`, `data`, `web`, `systems`, or `hardware` for the category.
- Set `featured` to `wide` or `standard` for the homepage, with a `homeOrder` number for its position there. Omit both for catalog-only projects.
- Set `compact` to `true` to list older work as a single row without its image.
- Use the GitHub repository name under l-velazquez for `repo`. Add an optional HTTPS `live` URL for a demo. For a private repository, omit `repo` and set `caseStudy` to a local story page.
- Supply English and Spanish descriptions and details. Titles can be a single product name or a pair of translations.
- Store new previews in `images/projects/`. A landscape WebP around 1360 × 884 works well. Standard cards fill the frame; set `--zoom` and `--focus` for the project in `css/projects.css` to crop to the most useful part. The azul-code preview is a demo-data screenshot of the app, framed as a macOS window. The clock and API previews are illustrations. The Facturando preview combines a demo-data screenshot with a simplified invoice.

For a university case study, provide a bilingual `role` line with campus, role and dates instead of an image and repository. These entries appear as compact rows in the catalog. Wide projects show their technical details directly in the catalog.

The catalog build also regenerates the Spanish pages in `es/` and the language metadata. After changing only page text, run `node scripts/build-locales.mjs`. Edit the root HTML and its `data-es` attributes, then include the generated pages. Keep translated text on elements without child markup.

For a public campus project, add both `live` and `image` to the role entry. The Certificaciones del RCM preview comes from https://certificaciones.rcm.upr.edu/static/catalog/social-preview.png.
