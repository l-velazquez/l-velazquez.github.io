// Draws the garita in "Make your own". Outlines stay sharp and only the
// shading is dithered, with the same 4×4 pattern as garita-dither-fine.svg.
(() => {
  const canvas = document.querySelector(".make canvas");
  const form = document.querySelector(".make form");
  const context = canvas.getContext("2d");
  const pattern = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const colors = {
    blue: {
      stone: ["#ffffff", "#cfe5fa", "#94c4ef", "#5fa2de"],
      dark: ["#6db4f0", "#3b86c9", "#1f66a6", "#103d6b"],
      room: ["#8cc3f2", "#3b86c9", "#174f87", "#0c2a4d", "#050f20"],
    },
    sunset: {
      stone: ["#fff6e6", "#fbdcae", "#f0b27a", "#d9824f"],
      dark: ["#f7a072", "#d9603f", "#a8413f", "#6f2340"],
      room: ["#ffc98f", "#d9603f", "#8f3340", "#4a1a35", "#220a1c"],
    },
    sea: {
      stone: ["#ffffff", "#d3eee7", "#9ad6ca", "#5fb0a6"],
      dark: ["#7fd0c4", "#3a9a95", "#1f6c75", "#0f414d"],
      room: ["#a8e6dc", "#3a9a95", "#1b5f68", "#0c333d", "#051a20"],
    },
    ink: {
      stone: ["#ffffff", "#e4e9ee", "#b9c3cd", "#8595a5"],
      dark: ["#8595a5", "#52657a", "#2c4057", "#10243a"],
      room: ["#b9c3cd", "#52657a", "#2c4057", "#142a42", "#060f1a"],
    },
  };
  const windows = {
    slit: { x: 226, y: 276, w: 28, h: 78, r: 14 },
    square: { x: 216, y: 282, w: 48, h: 48, r: 7 },
    rectangle: { x: 220, y: 270, w: 40, h: 70, r: 6 },
  };
  const box = (x, y, w, h, r) => {
    const path = new Path2D();
    path.roundRect(x, y, w, h, r);
    return path;
  };
  // Light falls from the left. 0 is the lightest color in a palette.
  const bar = (x0, x1, light = 0.3, depth = 2.5) => (x) => {
    const u = (x - x0) / (x1 - x0);
    return u < light ? ((light - u) / light) * 1.1 : ((u - light) / (1 - light)) * depth;
  };
  const ball = (cx, cy, r) => (x, y) => (Math.hypot(x - cx, y - cy) / r) * 3;
  const wallEnd = (x) => (x < 350 ? 1 : Math.max(0, (478 - x) / 128));

  function shade(path, [x0, y0, x1, y1], palette, tone, size, alpha) {
    // Cells must land on whole canvas pixels (1.8 per unit), or thin lines show between them.
    const step = size || 20 / 9;
    context.save();
    context.clip(path);
    for (let j = Math.floor((y0 - 20) / step); j * step + 20 < y1; j++)
      for (let i = Math.floor(x0 / step); i * step < x1; i++) {
        const x = (i + 0.5) * step, y = (j + 0.5) * step + 20;
        const at = Math.max(0, Math.min(palette.length - 1, tone(x, y)));
        if (size) {
          const cut = (pattern[j & 3][i & 3] + 0.5) / 16;
          if (alpha && alpha(x) <= (pattern[(i + 1) & 3][(j + 2) & 3] + 0.5) / 16) continue;
          context.fillStyle = palette[Math.min(palette.length - 1, Math.floor(at + cut))];
        } else {
          context.globalAlpha = alpha ? alpha(x) : 1;
          const low = Math.min(palette.length - 2, Math.floor(at));
          context.fillStyle = mix(palette[low], palette[low + 1], at - low);
        }
        context.fillRect(i * step, j * step + 20, step, step);
      }
    context.restore();
  }
  function mix(a, b, t) {
    const part = (color, i) => parseInt(color.slice(i, i + 2), 16);
    return "rgb(" + [1, 3, 5].map((i) => Math.round(part(a, i) + (part(b, i) - part(a, i)) * t)) + ")";
  }

  function draw() {
    const chosen = new FormData(form);
    const { stone, dark, room } = colors[chosen.get("color")];
    const size = Number(chosen.get("pixels"));
    const dome = Number(chosen.get("dome"));
    const top = 206 - dome, side = 206 - dome * 0.595;
    // The tallest dome needs 26 units more than the original drawing.
    context.setTransform(2, 0, 0, 2, 0, -40);
    context.clearRect(0, 0, 480, 720);
    context.translate(24, 72);
    context.scale(0.9, 0.9);
    const base = bar(130, 350, 0.3, 1.6);
    shade(new Path2D("M130 420C118 462 146 484 172 500C200 518 204 560 240 600C276 560 280 518 308 500C334 484 362 462 350 420Z"),
      [120, 420, 360, 600], stone, (x, y) => 0.75 + base(x) * 0.8 + ((y - 420) / 180) * 0.5, size);
    shade(box(156, 214, 168, 190, 0), [156, 214, 324, 404], stone, bar(156, 324), size);
    shade(box(130, 398, 220, 30, 8), [130, 398, 350, 428], dark, bar(100, 350, 0.2, 3), size);
    shade(new Path2D(`M150 206C150 ${side} 188 ${top + 5} 240 ${top}C292 ${top + 5} 330 ${side} 330 206Z`),
      [150, top, 330, 206], dark, ball(200, 206 - dome * 0.67, 140), size);
    shade(box(132, 198, 216, 30, 15), [132, 198, 348, 228], stone, bar(132, 348), size);
    shade(box(218, top - 16, 44, 22, 6), [218, top - 16, 262, top + 6], stone, bar(214, 262), size);
    shade(box(218, top - 58, 44, 44, 22), [218, top - 58, 262, top - 14], dark, ball(231, top - 46, 36), size);
    const { x, y, w, h, r } = windows[chosen.get("window")];
    // Seen from below: the underside of the top and the left inner side catch light.
    shade(box(x, y, w, h, r), [x, y, x + w, y + h], room, (px, py) => {
      const l = px - x, t = py - y;
      if (t < 10 && t <= l) return 0.1 + (l / w) * 0.9;
      if (l < 10) return 0.8 + (t / h) * 1.1;
      return 2.6 + ((l - 10) / (w - 10)) * 0.8 + ((t - 10) / (h - 10)) * 1.1;
    }, size && Math.max(5, size / 2));
    shade(new Path2D("M304 346L480 316V400L286 428Z"), [286, 316, 480, 428], stone, (px) => (px - 300) / 75, size, wallEnd);
    shade(new Path2D("M286 428L480 400V720H204L236 590Z"), [204, 400, 480, 720], dark,
      (px, py) => 0.35 + ((px - 204) / 276) * 2.2 + ((py - 400) / 320) * 0.7, size, wallEnd);
  }
  form.addEventListener("input", draw);
  form.addEventListener("submit", (event) => event.preventDefault());
  // The fields go back to their defaults right after this event.
  form.addEventListener("reset", () => setTimeout(draw));
  draw();
})();
