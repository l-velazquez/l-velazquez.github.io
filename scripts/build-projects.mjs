// Run from the repository root with node scripts/build-projects.mjs.
// Keep all project copy in data/projects.json. Projects are listed newest first
// by "year" (the year work started); array order breaks ties within a year.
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
};
const ids = new Set();
for (const project of projects) {
  const { id, category, image, featured, year, until } = project;
  if (
    !/^[a-z][a-z0-9-]*$/.test(id) ||
    ids.has(id) ||
    !Object.hasOwn(categories, category) ||
    category === "all" ||
    (project.role ? (!project.role.en || !project.role.es || (project.live && !existsSync(image))) : !existsSync(image) || !project.repo) ||
    ![undefined, "standard", "wide"].includes(featured) ||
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
// Grouped cards sit under a year heading, so they only repeat multi-year ranges.
function card(p, home, grouped) {
  const tag = grouped || home ? "h3" : "h2";
  if (p.role) {
    return `<article id="${p.id}" data-category="${p.category}" class="project campus${p.live ? " public-work" : ""}">
  ${p.live ? `<a class="preview" href="${escape(p.live)}" aria-labelledby="${p.id}-title"><img src="${escape(p.image)}" alt=""></a>` : ""}
  <div class="project-info">
    <p class="role-line">${localize(p.role)}${grouped && !p.until ? "" : " · " + years(p)}</p>
    <${tag} id="${p.id}-title">${localize(p.title)}</${tag}>
    <p>${localize(p.description)}</p>
    <p>${projectDetails(p)}</p>
    ${p.live ? `<div class="actions"><a href="${escape(p.live)}">${label("Search certifications", "Buscar certificaciones")}${arrow}</a>${p.caseStudy ? `<a href="${escape(p.caseStudy)}">${label("Read the case study", "Leer el estudio de caso")}</a>` : ""}</div>` : `<div class="stack">${p.stack.map(escape).join(" &nbsp;·&nbsp; ")}</div>`}
  </div>
</article>`;
  }
  const repo = "https://github.com/l-velazquez/" + p.repo;
  const wide = p.featured === "wide";
  const destination = p.live || repo;
  const actions =
    home && !p.live
      ? '<a href="' +
        "projects.html#" + p.id +
        '">' +
        label("Explore project", "Ver proyecto") +
        arrow +
        "</a>"
      : p.live
        ? '<a href="' +
          escape(p.live) +
          '">' +
          (p.category === "web"
            ? label("Visit site", "Ver sitio")
            : p.category === "data" && p.id !== "rcm"
              ? label("Open map", "Abrir mapa")
              : label("Open app", "Abrir aplicación")) +
          arrow +
          "</a>"
        : "";
  return `<article id="${p.id}" data-category="${p.category}" class="project${wide ? " wide" : ""}">
  <a class="preview" href="${escape(destination)}" aria-labelledby="${p.id}-title">
    <img src="${escape(p.image)}" loading="lazy" alt="">
  </a>
  <div class="project-info">
    ${grouped ? "" : `<p class="project-year">${years(p)}</p>`}
    <${tag} id="${p.id}-title">${localize(p.title)}</${tag}>
    <p>${localize(p.description)}</p>
    <div class="stack">${p.stack.map(escape).join(" &nbsp;·&nbsp; ")}</div>
    ${home ? "" : wide ? "<p>" + projectDetails(p) + "</p>" : "<details><summary>" + label("How it works", "Cómo funciona") + "</summary><p>" + projectDetails(p) + "</p></details>"}
    <div class="actions">
      ${actions}
      <a href="${escape(repo)}">${label("Source code", "Código fuente")}${arrow}</a>
    </div>
  </div>
</article>`;
}

function yearGroups(list) {
  return [...new Set(list.map((p) => p.year))]
    .map(
      (year) => `<section class="year-group" aria-labelledby="year-${year}">
<h2 class="year-heading" id="year-${year}">${year}</h2>
<div class="projects">
${list.filter((p) => p.year === year).map((p) => card(p, false, true)).join("\n")}
</div>
</section>`,
    )
    .join("\n");
}

for (const file of ["index.html", "projects.html", "styleguide.html"]) {
  const home = file === "index.html";
  const list = projects.filter((p) =>
    home
      ? p.featured
      : file === "styleguide.html"
        ? ["health", "packet"].includes(p.id)
        : true,
  );
  const grouped = file === "projects.html";
  const controls =
    file === "projects.html"
      ? `<div class="filters" role="group" aria-labelledby="catalog-title" hidden>
${filters}
</div>
<p class="result-count" role="status"></p>`
      : "";
  const block = `<!-- catalog:start -->
<!-- Generated by scripts/build-projects.mjs from data/projects.json -->
${controls}
${grouped ? yearGroups(list) : `<div class="projects">\n${list.map((p) => card(p, home)).join("\n")}\n</div>`}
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
