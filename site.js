(() => {
  const root = document.documentElement;
  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Preferences last for this page only. */
    }
  }
  const system = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme(dark) {
    root.dataset.theme = dark ? "dark" : "light";
    document
      .querySelector("#theme")
      ?.setAttribute("aria-pressed", String(dark));
  }
  applyTheme(read("theme") ? read("theme") === "dark" : system.matches);
  system.addEventListener("change", () => {
    if (!read("theme")) applyTheme(system.matches);
  });
  document.addEventListener("DOMContentLoaded", () => {
    const language = document.querySelector("#language");
    const theme = document.querySelector("#theme");
    const pdf = document.querySelector("#pdf");
    const labels = Array.from(document.querySelectorAll("[data-es]"), (el) => [
      el,
      el.textContent,
    ]);
    const filters = document.querySelector(".filters");
    function filterProjects() {
      if (!filters) return;
      const category = new URLSearchParams(location.search).get("category");
      const buttons = Array.from(filters.querySelectorAll("button"));
      const selected =
        buttons.find((b) => b.dataset.filter === category) || buttons[0];
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button === selected));
      }
      let count = 0;
      for (const card of document.querySelectorAll(".project")) {
        card.hidden =
          selected.dataset.filter !== "all" &&
          card.dataset.category !== selected.dataset.filter;
        if (!card.hidden) count++;
      }
      for (const group of document.querySelectorAll(".year-group"))
        group.hidden = !group.querySelector(".project:not([hidden])");
      const noun = root.lang === "es" ? "proyecto" : "project";
      document.querySelector(".result-count").textContent =
        selected.textContent +
        " — " +
        count +
        " " +
        noun +
        (count === 1 ? "" : "s");
    }
    if (filters) {
      filters.hidden = false;
      filters.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button || button.getAttribute("aria-pressed") === "true") return;
        const url = new URL(location.href);
        url.hash = "";
        if (button.dataset.filter === "all")
          url.searchParams.delete("category");
        else url.searchParams.set("category", button.dataset.filter);
        history.pushState(null, "", url);
        filterProjects();
      });
      window.addEventListener("popstate", filterProjects);
    }
    function translate(es) {
      root.lang = es ? "es" : "en";
      for (const [el, english] of labels)
        el.textContent = es ? el.dataset.es : english;
      filterProjects();
      language.querySelector("span").textContent = es ? "EN" : "ES";
      language.setAttribute(
        "aria-label",
        es ? "Switch to English" : "Cambiar a español",
      );
      theme.setAttribute("aria-label", es ? "Modo oscuro" : "Dark mode");
      if (pdf)
        pdf.href = es
          ? "Luis-Velazquez-Sosa-ES.pdf"
          : "Luis-Velazquez-Sosa.pdf";
    }
    const alternate = document.querySelector(
      'link[hreflang="' + (root.lang === "es" ? "en" : "es") + '"]',
    );
    if (alternate) {
      filterProjects();
      language.onclick = () => {
        const file = location.pathname.split("/").pop() || "index.html";
        const prefix = root.lang === "es" ? "../" : "es/";
        location.assign(prefix + file + location.search + location.hash);
      };
    } else {
      translate(read("lang") === "es");
      language.onclick = () => {
        translate(root.lang !== "es");
        save("lang", root.lang);
      };
    }
    applyTheme(root.dataset.theme === "dark");
    theme.onclick = () => {
      applyTheme(root.dataset.theme !== "dark");
      save("theme", root.dataset.theme);
    };
    const atlas = document.querySelector(".atlas");
    if (
      atlas &&
      matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)")
        .matches
    ) {
      atlas.onpointermove = (e) => {
        const box = atlas.getBoundingClientRect();
        atlas.style.setProperty(
          "--shift",
          (e.clientX - box.left - box.width / 2) * 0.024 + "px",
        );
      };
      atlas.onpointerleave = () => atlas.style.removeProperty("--shift");
    }
  });
})();
