# Updating the portfolio

Edit `projects.json` and run `node scripts/build-projects.mjs` from the repository root. No npm install is needed. Include the regenerated HTML with your changes. GitHub Pages serves the files directly.

- The catalog is grouped by year, and array order breaks ties. Use a unique lowercase ID and keep existing IDs stable for links.
- Use `apps`, `data`, `web`, `systems`, or `hardware` for the category.
- The homepage shows a single row of three projects. To put one there, give it a `homeOrder` number for its position, an `image` and a one-sentence `summary` in English and Spanish. Add a `homeTitle` if the full title uses an acronym visitors may not know. Each card opens the project’s catalog entry. Omit both fields for catalog-only projects.
- Set `featured` to `wide` to show the whole preview on a colored backdrop and the technical details in the catalog.
- Set `compact` to `true` to list older work as a single row without its image.
- Use the GitHub repository name under l-velazquez for `repo`. Add an optional HTTPS `live` URL for a demo. For a private repository, omit `repo` and set `caseStudy` to a local story page.
- Supply English and Spanish descriptions and details. Titles can be a single product name or a pair of translations.
- Store new previews in `images/projects/`. A landscape WebP around 1360 × 884 works well. Standard cards fill the frame; set `--zoom` and `--focus` for the project in `css/projects.css` to crop to the most useful part. The azul-code preview is a demo-data screenshot of the app, framed as a macOS window. The clock and API previews are illustrations. The Facturando preview combines a demo-data screenshot with a simplified invoice.

For a university case study, provide a bilingual `role` line with campus, role and dates instead of an image and repository. These entries appear as compact rows in the catalog. Wide projects show their technical details directly in the catalog.

The catalog build also regenerates the Spanish pages in `es/` and the language metadata. After changing only page text, run `node scripts/build-locales.mjs`. Edit the root HTML and its `data-es` attributes, then include the generated pages. Keep translated text on elements without child markup.

For a public campus project, add both `live` and `image` to the role entry. The Certificaciones del RCM preview comes from https://certificaciones.rcm.upr.edu/static/catalog/social-preview.png.

## Homepage map

`sea-map.js` rolls waves through the sea lines on the homepage. It draws `waves.webp` with help from `coast.webp`, which covers the same area and stores the distance to the nearest shore, up to 1,000 pixels of `waves.webp`, as `sqrt(distance / 1000)`. If you redraw the map, remake both so they still line up.

## Certification map

`certification-map.json` supplies the 3D map in `certificaciones.html`. It was made from the 4,120 certifications in the November 30, 2026 production backup.

1. Take the title and first page of each certification, clean them with `catalog/services/embeddings.py` from the catalog project and embed them with EmbeddingGemma 2 through Ollama.
2. Project the vectors with UMAP (3 components, cosine distance, 15 neighbors, minimum distance 0.5, seed 7). This keeps 39% of the ten nearest neighbors.
3. Give each certification one of the 16 topics with a local language model (`qwen3.5:4b` through Ollama, temperature 0), using its title and the start of its first page. Personnel decisions use fixed wording, so correct those with rules. The Senate doesn’t grant them, so file its certifications about ranks, promotions, tenure and leave under faculty policies. Certifications that still await OCR only have a catalog description; assign them by hand. Check a sample of every topic.
4. For each sample search, find the ten nearest certifications in the original 768 dimensions.

`xyz` holds three integers for each point. `topic`, `body` and `year` follow the same order. `topic` has one base-16 digit per point, matching `data-topic` in `certificaciones.html`. Points are sorted by topic and position and carry no title, number or link because many certifications name a person. Only the certifications shared by both versions of a sample search link to the catalog. Review those for names before adding a search. A search about leave, pensions or aid can lead to one employee’s record, so leave those out. If you change the topics, update the buttons and counts in `certificaciones.html` too.
