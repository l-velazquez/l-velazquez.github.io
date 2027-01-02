// Run from the repository root with node scripts/build-projects.mjs.
// Keep all project copy in data/projects.json. Projects are listed newest first
// by "year" (the year work started); array order breaks ties within a year.
// The homepage shows only projects with a "homeOrder", in that order.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const projects = JSON.parse(readFileSync("data/projects.json", "utf8")).sort(
  (a, b) => b.year - a.year,
);
const categories = {
  all: ["All", "Todos"],
  apps: ["Applications", "Aplicaciones"],
  data: ["Data & maps", "Datos y mapas"],
  web: ["Web", "Web"],
  systems: ["Systems", "Sistemas"],
  hardware: ["Hardware", "Hardware"],
  // Filled by projects with "raspberryPi": true, whatever their category.
  "raspberry-pi": ["Raspberry Pi", "Raspberry Pi"],
};
const ids = new Set();
for (const project of projects) {
  const { id, category, image, featured, homeOrder, summary, year, until } = project;
  if (
    !/^[a-z][a-z0-9-]*$/.test(id) ||
    ids.has(id) ||
    !Object.hasOwn(categories, category) ||
    ["all", "raspberry-pi"].includes(category) ||
    (project.role ? (!project.role.en || !project.role.es || (project.live && !existsSync(image))) : !existsSync(image) || !(project.repo || project.caseStudy)) ||
    ![undefined, "wide"].includes(featured) ||
    (homeOrder !== undefined && !(Number.isInteger(homeOrder) && existsSync(image) && summary?.en && summary.es)) ||
    !Number.isInteger(year) ||
    ![undefined, "present"].includes(until) && !(Number.isInteger(until) && until > year)
  ) {
    throw Error("Invalid project, duplicate ID or missing image: " + id);
  }
  ids.add(id);
}
function escape(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
}
function label(en, es) {
  return '<span data-es="' + escape(es) + '">' + escape(en) + "</span>";
}
function localize(value) {
  return typeof value === "string" ? escape(value) : label(value.en, value.es);
}
function years({ year, until }) {
  const range = until === "present" ? label(year + "–present", year + "–presente") : until ? year + "–" + until : year;
  return `<time datetime="${year}">${range}</time>`;
}
function projectDetails({ details, detailLink }) {
  if (!detailLink) return localize(details);
  const { text, url } = detailLink;
  const en = details.en.split(text);
  const es = details.es.split(text);
  if (en.length !== 2 || es.length !== 2 || !url.startsWith("https://"))
    throw Error("Expected one matching link in each translation: " + text);
  return label(en[0], es[0]) +
    `<a href="${escape(url)}">${escape(text)}</a>` +
    label(en[1], es[1]);
}
const arrow =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"><path d="M5 19 19 5M6 5h13v13"/></svg>';
// ↗ leaves the site; → stays on it.
const internalArrow = arrow.replace("M5 19 19 5M6 5h13v13", "M4 12h16m-6-6 6 6-6 6");
const filters = Object.entries(categories)
  .map(
    ([key, names]) =>
      '<button type="button" data-filter="' +
      key +
      '" aria-pressed="' +
      (key === "all") +
      '">' +
      label(...names) +
      "</button>",
  )
  .join("\n");
function link(url, text) {
  const internal = !url.startsWith("https://");
  return `<a href="${escape(url)}">${text}${internal ? internalArrow : arrow}</a>`;
}
function projectLinks(p) {
  const links = [];
  if (p.role) {
    if (p.live) links.push(link(p.live, label("Search certifications", "Buscar certificaciones")));
    if (p.caseStudy) links.push(link(p.caseStudy, label("Read the case study", "Leer el estudio de caso")));
    return links;
  }
  if (p.live) {
    links.push(
      link(
        p.live,
        p.category === "web"
          ? label("Visit site", "Ver sitio")
          : p.category === "data" && p.id !== "rcm"
            ? label("Open map", "Abrir mapa")
            : label("Open app", "Abrir aplicación"),
      ),
    );
  }
  if (p.caseStudy) links.push(link(p.caseStudy, label("Read the story", "Leer la historia")));
  if (p.repo) links.push(link("https://github.com/l-velazquez/" + p.repo, label("Source code", "Código fuente")));
  return links;
}
const icon = (path) =>
  `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${path}"/></svg>`;
// Opens the Raspberry Pi tab. pi-model.js loads the model into the canvas.
const piBoard = `<div class="pi-board" data-tab="raspberry-pi" hidden>
  <div class="pi-stage">
    <img src="images/projects/raspberry-pi-5.webp" loading="lazy" width="1200" height="900" alt="">
    <canvas tabindex="0" role="img" aria-labelledby="pi-board-label"></canvas>
    <p id="pi-board-label" class="pi-label" data-es="Modelo 3D de una Raspberry Pi 5. Arrástralo o usa las flechas para girarlo.">3D model of a Raspberry Pi 5. Drag it or use the arrow keys to turn it.</p>
    <p class="pi-status" role="status" data-es="Cargando el modelo…">Loading the model…</p>
    <p class="pi-error" role="alert" hidden data-es="No se pudo cargar el modelo. Vuelve a cargar la página para intentarlo.">The model could not load. Reload the page to try again.</p>
  </div>
  <div class="pi-tools" role="group" aria-labelledby="pi-board-label" hidden>
    <div>
      <button type="button" data-view="top">${label("Top", "Arriba")}</button>
      <button type="button" data-view="ports">${label("Ports", "Puertos")}</button>
      <button type="button" data-view="back">${label("Underside", "Abajo")}</button>
      <button type="button" data-view="reset">${label("Reset", "Restablecer")}</button>
    </div>
    <div>
      <button type="button" data-view="spin"><span data-es="Pausar">Pause</span><span hidden data-es="Girar">Rotate</span></button>
      <button type="button" data-view="out">${icon("M5 12h14")}<span class="pi-label" data-es="Alejar">Zoom out</span></button>
      <button type="button" data-view="in">${icon("M5 12h14M12 5v14")}<span class="pi-label" data-es="Acercar">Zoom in</span></button>
    </div>
  </div>
  <div class="pi-about">
    <h2>Raspberry Pi 5</h2>
    <p>${label("The Pi 5 became my work computer. Today I run two of them as servers, one in Ashburn, Virginia, and the other here in San Juan. Drag the board to look around it.", "La Pi 5 se convirtió en mi computadora de trabajo. Hoy tengo dos que uso como servidores, una en Ashburn, Virginia, y la otra aquí en San Juan. Arrastra la placa para verla por todos lados.")}</p>
    <div class="actions">${link("raspberry-pi.html", label("Read my Raspberry Pi story", "Leer mi historia con la Raspberry Pi"))}</div>
    <p class="pi-credit">${label("3D model by Raspberry Pi Ltd,", "Modelo 3D de Raspberry Pi Ltd,")} <a href="models/raspberry-pi-5-LICENSE.txt">${label("MIT License", "licencia MIT")}</a></p>
  </div>
</div>`;
// The homepage only introduces a project. Its catalog entry has the rest.
function homeCard(p) {
  return `<article id="${p.id}" class="project">
  <div class="preview"><img src="${escape(p.image)}" loading="lazy" alt=""></div>
  <h3><a href="projects.html#${p.id}">${localize(p.homeTitle ?? p.title)}&nbsp;${internalArrow}</a></h3>
  <p>${localize(p.summary)}</p>
</article>`;
}
// Grouped cards sit under a year heading, so they only repeat multi-year ranges.
function card(p, grouped) {
  const tag = grouped ? "h3" : "h2";
  const title = `<${tag} id="${p.id}-title">${localize(p.title)}</${tag}>`;
  const role = p.role
    ? `<p class="role-line">${localize(p.role)}${grouped && !p.until ? "" : " · " + years(p)}</p>`
    : "";
  const stack = `<div class="stack">${p.stack.map(escape).join(" &nbsp;·&nbsp; ")}</div>`;
  const howItWorks = `<details><summary>${label("How it works", "Cómo funciona")}</summary><p>${projectDetails(p)}</p></details>`;
  const links = projectLinks(p);
  const actions = links.length ? `<div class="actions">\n      ${links.join("\n      ")}\n    </div>` : "";
  const attributes = `id="${p.id}" data-category="${p.category}${p.raspberryPi ? " raspberry-pi" : ""}"`;

  // Campus systems without a public site, and older work, take one row each.
  if (p.compact || (p.role && !p.live)) {
    return `<article ${attributes} class="project compact">
  <div>
    ${role || (grouped ? "" : `<p class="project-year">${years(p)}</p>`)}
    ${title}
    ${stack}
  </div>
  <div>
    <p>${localize(p.description)}</p>
    ${p.role ? `<p>${projectDetails(p)}</p>` : howItWorks}
    ${actions}
  </div>
</article>`;
  }
  if (p.role) {
    return `<article ${attributes} class="project public-work">
  <a class="preview" href="${escape(p.live)}" aria-labelledby="${p.id}-title"><img src="${escape(p.image)}" alt=""></a>
  <div class="project-info">
    ${role}
    ${title}
    <p>${localize(p.description)}</p>
    <p>${projectDetails(p)}</p>
    ${actions}
  </div>
</article>`;
  }
  const wide = p.featured === "wide";
  const destination =
    p.live || p.caseStudy || "https://github.com/l-velazquez/" + p.repo;
  return `<article ${attributes} class="project${wide ? " wide" : ""}">
  <a class="preview" href="${escape(destination)}" aria-labelledby="${p.id}-title">
    <img src="${escape(p.image)}" loading="lazy" alt="">
  </a>
  <div class="project-info">
    ${role || (grouped ? "" : `<p class="project-year">${years(p)}</p>`)}
    ${title}
    <p>${localize(p.description)}</p>
    ${stack}
    ${wide ? `<p>${projectDetails(p)}</p>` : howItWorks}
    ${actions}
  </div>
</article>`;
}

function yearGroups(list) {
  return [...new Set(list.map((p) => p.year))]
    .map(
      (year) => `<section class="year-group" aria-labelledby="year-${year}">
<h2 class="year-heading" id="year-${year}">${year}</h2>
<div class="projects">
${list.filter((p) => p.year === year).map((p) => card(p, true)).join("\n")}
</div>
</section>`,
    )
    .join("\n");
}

for (const file of ["index.html", "projects.html", "styleguide.html"]) {
  const home = file === "index.html";
  const list = projects.filter((p) =>
    home
      ? p.homeOrder
      : file === "styleguide.html"
        ? ["health", "packet"].includes(p.id)
        : true,
  );
  if (home) list.sort((a, b) => a.homeOrder - b.homeOrder);
  const grouped = file === "projects.html";
  const controls =
    file === "projects.html"
      ? `<div class="filters" role="group" aria-labelledby="catalog-title" hidden>
${filters}
</div>
<p class="result-count" role="status"></p>
${piBoard}`
      : "";
  const block = `<!-- catalog:start -->
<!-- Generated by scripts/build-projects.mjs from data/projects.json -->
${controls}
${grouped ? yearGroups(list) : `<div class="projects">\n${list.map((p) => (home ? homeCard(p) : card(p))).join("\n")}\n</div>`}
<!-- catalog:end -->`;
  const page = readFileSync(file, "utf8");
  const region = /<!-- catalog:start -->[\s\S]*?<!-- catalog:end -->/;
  if (!region.test(page)) throw Error("Missing catalog markers in " + file);
  writeFileSync(
    file,
    page.replace(region, () =>
      block.replaceAll("\n", "\n        ").replace(/ +$/gm, ""),
    ),
  );
}

// Produce static translations after refreshing all catalog regions.
await import("./build-locales.mjs");
