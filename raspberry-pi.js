const displayVideo = document.querySelector("#pi-animation");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function updatePlayback() {
  displayVideo.autoplay = !reducedMotion.matches;
  if (reducedMotion.matches) {
    displayVideo.pause();
  } else {
    // Native controls remain available if the browser blocks autoplay.
    displayVideo.play().catch(() => {});
  }
}

reducedMotion.addEventListener("change", updatePlayback);
updatePlayback();
