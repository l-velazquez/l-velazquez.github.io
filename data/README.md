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

## Certification map

`certification-map.json` supplies the 3D map in `certificaciones.html`. It was made from the 4,120 certifications in the November 30, 2026 production backup.

1. Take the title and first page of each certification, clean them with `catalog/services/embeddings.py` from the catalog project and embed them with EmbeddingGemma 2 through Ollama.
2. Project the vectors with UMAP (3 components, cosine distance, 20 neighbors, minimum distance 0.18, seed 7).
3. Group the original vectors with k-means (24 groups, seed 0). The nine topic names combine those groups and were assigned after reading examples.
4. For each sample search, find the ten nearest certifications in the original 768 dimensions.

`xyz` holds three integers for each point. `topic`, `body` and `year` follow the same order. Points are sorted by topic and position and carry no title, number or link because many certifications name a person. Only the certifications shared by both versions of a sample search link to the catalog. Review those for names before adding a search. If you change the topics, update the table in `certificaciones.html` too.
