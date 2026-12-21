(() => {
  const section = document.querySelector("#island-projects");
  const buttons = section.querySelectorAll("[data-area]");
  function choose(area) {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.area === area));
    }
    section.querySelector("#city-links").hidden = area !== "city";
    section.querySelector("#island-links").hidden = area !== "island";
  }
  for (const button of buttons) {
    button.addEventListener("click", () => choose(button.dataset.area));
  }
  choose("city");
  section.classList.add("interactive");

  const canvas = document.querySelector(".clock canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Puerto_Rico",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  // Seven rows per digit. Each row is a five-bit LED pattern.
  const digits = [
    [14, 17, 19, 21, 25, 17, 14],
    [4, 12, 4, 4, 4, 4, 14],
    [14, 17, 1, 2, 4, 8, 31],
    [30, 1, 1, 14, 1, 1, 30],
    [2, 6, 10, 18, 31, 2, 2],
    [31, 16, 16, 30, 1, 1, 30],
    [14, 16, 16, 30, 17, 17, 14],
    [31, 1, 2, 4, 8, 8, 8],
    [14, 17, 17, 14, 17, 17, 14],
    [14, 17, 17, 15, 1, 1, 14],
  ];
  // Match the browser palette in images/projects/clock.svg.
  function colorAt(hour) {
    if (hour < 5 || hour >= 23) return "#aa2826";
    if (hour < 7 || hour >= 21) return "#ff4840";
    if (hour === 7 || hour >= 17) return "#ffac48";
    return "#f9fcff";
  }
  function tick() {
    const now = new Date();
    const time = format.format(now);
    const color = colorAt(Number(time.slice(0, 2)));
    canvas.setAttribute("aria-label", time + " AST");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < 7; y++) {
      const row = Array(27).fill(false);
      for (const [index, start] of [
        [0, 0],
        [1, 6],
        [3, 16],
        [4, 22],
      ]) {
        const bits = digits[time[index]][y];
        for (let i = 0; i < 5; i++) row[start + i] = bits & (16 >> i);
      }
      row[13] = y === 2 || y === 4;
      row.forEach((lit, x) => {
        ctx.fillStyle = lit ? color : "#1a3546";
        ctx.beginPath();
        ctx.arc(28 + 14 * x, 30 + 14 * y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    setTimeout(tick, 60000 - (now.getTime() % 60000));
  }
  tick();
  canvas.parentElement.hidden = false;
})();
