# Luis Velázquez-Sosa · Portfolio

[Visit the portfolio](https://l-velazquez.com/) · [Explore the visual timeline](https://l-velazquez.com/history/) · [Browse all tags](https://github.com/l-velazquez/l-velazquez.github.io/tags)

## How the site changed

The first upload still said “Mountain.” By 2022 the same blue wave framed my name and a short introduction to my computer science studies. The later designs trace my work in biomedical research, software engineering and mapping Puerto Rico.

These screenshots were rendered from the archived commits. Dates refer to commits. Some versions were experiments on separate branches. Select a screenshot for a larger view or its title to browse the original files.

| 2021-01-27 | 2022-08-05 |
| --- | --- |
| [![First uploaded homepage template](images/history/2021-original.webp)](images/history/2021-original.webp)<br>[First uploaded homepage template](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2021-original) | [![Personal homepage with a computer science introduction](images/history/2022-redesign.webp)](images/history/2022-redesign.webp)<br>[Personal homepage with a computer science introduction](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2022-redesign) |

| 2023-01-09 | 2023-04-20 |
| --- | --- |
| [![Computer science portfolio with a portrait](images/history/2023-profile-v2.webp)](images/history/2023-profile-v2.webp)<br>[Computer science portfolio with a portrait](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2023-profile-v2)<br>Source branch `Profile-v2` | [![Portfolio with a biomedical research introduction](images/history/2023-main.webp)](images/history/2023-main.webp)<br>[Portfolio with a biomedical research introduction](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2023-main)<br>Source branch `main` |

| 2023-12-09 | 2024-10-23 |
| --- | --- |
| [![Alternative profile and recent projects](images/history/2023-new-page.webp)](images/history/2023-new-page.webp)<br>[Alternative profile and recent projects](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2023-new-page)<br>Source branch `New-page` | [![Résumé focused on data science and machine learning](images/history/2024-simplistic.webp)](images/history/2024-simplistic.webp)<br>[Résumé focused on data science and machine learning](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2024-simplistic)<br>Source branch `simplistic` |

| 2024-12-24 | 2026-05-26 |
| --- | --- |
| [![Expanded biography and university development work](images/history/2024-features.webp)](images/history/2024-features.webp)<br>[Expanded biography and university development work](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2024-features)<br>Source branch `features` | [![Six-project gallery with research and hardware](images/history/2026-projects.webp)](images/history/2026-projects.webp)<br>[Six-project gallery with research and hardware](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2026-projects)<br>Source branch `projects-added` |

| 2026-07-01 | 2026-12-12 |
| --- | --- |
| [![Blue gradient homepage before the bilingual redesign](images/history/2026-intro.webp)](images/history/2026-intro.webp)<br>[Blue gradient homepage before the bilingual redesign](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2026-intro)<br>Source branch `Intro-page` | [![Bilingual redesign with Puerto Rico relief map](images/history/2026-cartography.webp)](images/history/2026-cartography.webp)<br>[Bilingual redesign with Puerto Rico relief map](https://github.com/l-velazquez/l-velazquez.github.io/tree/archive/2026-cartography)<br>Source branch `t3/frontend-page-design-upgrade` |

## Working on the site

GitHub Pages serves the root of `main` at [l-velazquez.com](https://l-velazquez.com/). Use short-lived `feature/*` branches for changes. The [v3.0.0 release snapshot](https://github.com/l-velazquez/l-velazquez.github.io/tree/v3.0.0) includes the bilingual redesign and this archive.

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the local site](http://127.0.0.1:8000/). The site uses static HTML, CSS and JavaScript. See the [project catalog instructions](data/README.md) when updating projects.

`node scripts/build-locales.mjs` rebuilds the Spanish pages and `sitemap.xml`. Add new pages to its `pages` list so search engines can find them. `robots.txt` points crawlers to the sitemap.

`contact.html` is a digital business card. Its QR code (`images/contact-qr.svg`) opens `https://l-velazquez.com/contact`, so keep that address working. Update `contact.vcf` whenever the contact details change.

`lets-work.html` turns a short form into an email with `lets-work.js`. The visitor sends it from their own email app, so the site needs no server or form service.

`sounds.js` synthesizes the interface sounds, with a coquí call for dark mode, a pitirre for light mode and a key click for every link and button. They are on by default; the speaker button in the header turns them off.

To inspect an older design without changing your working directory, extract the desired tag into a fresh folder.

```sh
git fetch origin --tags
mkdir portfolio-2024
git archive archive/2024-simplistic | tar -x -C portfolio-2024
```

Use annotated tags under `archive/` for design experiments worth keeping. Before removing a branch, check that its tip is reachable from `main` or a verified remote tag and that no open pull request needs it.
