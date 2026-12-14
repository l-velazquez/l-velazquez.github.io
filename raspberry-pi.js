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

async function updateTutorialViews() {
  const counter = document.querySelector("#tutorial-views");
  try {
    const response = await fetch(
      "https://raw.githubusercontent.com/l-velazquez/l-velazquez.github.io/youtube-stats/views.json",
      { credentials: "omit" },
    );
    if (!response.ok) return;
    const { videoId, views } = await response.json();
    if (videoId === "L97bvgQvoRM" && Number.isSafeInteger(views) && views > 0) {
      counter.textContent = views.toLocaleString("en-US");
    }
  } catch {
    // Keep the embedded count when the published snapshot is unavailable.
  }
}

updateTutorialViews();
