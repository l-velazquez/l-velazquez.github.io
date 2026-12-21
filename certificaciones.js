const sections = [...document.querySelectorAll(".prose h2[id]")];
const contents = document.querySelector(".reading aside");
function highlightSection() {
  const active = sections.findLast(h => h.getBoundingClientRect().top <= 120) || sections[0];
  const link = contents.querySelector('a[href="#' + active.id + '"]');
  if (link.hasAttribute("aria-current")) return;
  contents.querySelector("[aria-current]")?.removeAttribute("aria-current");
  link.setAttribute("aria-current", "location");
}
highlightSection();
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
