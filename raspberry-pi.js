const displayImage = document.querySelector("#pi-animation");
const toggle = document.querySelector(".pi-toggle");
const [playLabel, stopLabel] = toggle.children;
const poster = displayImage.src;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function showAnimation(playing) {
  displayImage.src = playing ? displayImage.dataset.animation : poster;
  playLabel.hidden = playing;
  stopLabel.hidden = !playing;
}

toggle.hidden = false;
toggle.addEventListener("click", () => showAnimation(!playLabel.hidden));
reducedMotion.addEventListener("change", () => showAnimation(!reducedMotion.matches));
showAnimation(!reducedMotion.matches);
