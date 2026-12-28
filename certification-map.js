// 3D map of the certification vectors. data/README.md explains how
// data/certification-map.json was made. Colors live in css/certificaciones.css.
(() => {
  const source = new URL("data/certification-map.json", document.currentScript.src);
  const figure = document.querySelector(".space");
  const stage = figure.querySelector(".space-stage");
  const canvas = stage.querySelector("canvas");
  const context = canvas.getContext("2d");
  const tip = stage.querySelector(".space-tip");
  const result = figure.querySelector(".space-result");
  const spinButton = figure.querySelector('[data-view="spin"]');
  const topicButtons = [...figure.querySelectorAll("[data-topic]")];
  const familyButtons = [...figure.querySelectorAll(".space-family")];
  const everything = figure.querySelector('[name="space-query"][value="-1"]');
  const about = figure.querySelector(".space-about");
  const slider = figure.querySelector(".space-years input");
  const bars = figure.querySelector(".space-bars");
  const yearLabel = figure.querySelector(".space-year output");
  const playButton = figure.querySelector('[data-view="play"]');
  const spanish = document.documentElement.lang === "es";
  const bodies = spanish
    ? ["Senado Académico", "Junta Administrativa"]
    : ["Academic Senate", "Administrative Board"];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // Word joiners keep a year range on one line.
  const range = (year) => year.replace("-", "\u2060–\u2060");
  const topics = topicButtons.map((button) => ({
    name: button.querySelector("span").textContent,
    family: button.closest("[data-family]").dataset.family,
  }));
  const allYears = yearLabel.textContent;
  const number = new Intl.NumberFormat("en-US");
  const home = { yaw: 0.5, pitch: 0.3, zoom: 1.05, x: 0, y: 0, z: 0 };
  const view = { ...home };
  let goal = { ...home };
  let data, count, points, screen, order, sprites, topicOf, lit, slots;
  let width = 0, height = 0;
  let query = null, near = null, family = null, topic = -1, year = 0, playing = 0, hovered = -1;
  let spinning = !still.matches, visible = false, frame = 0, last = 0;

  function sprite(color) {
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const c = dot.getContext("2d");
    c.fillStyle = color;
    c.arc(16, 16, 15, 0, Math.PI * 2);
    c.fill();
    return dot;
  }
  // Rotate around the point the camera looks at, then apply perspective.
  function project(x, y, z) {
    x -= view.x; y -= view.y; z -= view.z;
    const cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
    const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch);
    const across = x * cy + z * sy;
    const back = z * cy - x * sy;
    const up = y * cp - back * sp;
    const depth = 3.2 / Math.max(0.4, 3.2 + (y * sp + back * cp) * view.zoom);
    const scale = Math.min(width * 0.52, height * 0.58) * view.zoom * depth;
    return [width / 2 + across * scale, height / 2 - up * scale, depth];
  }
  function median(list) {
    return list.sort((a, b) => a - b)[list.length >> 1];
  }
  function prepare() {
    count = data.topic.length;
    // One base-16 digit for each point.
    topicOf = Uint8Array.from(data.topic, (digit) => parseInt(digit, 16));
    lit = new Uint8Array(count).fill(1);
    points = Float32Array.from(data.xyz, (v) => v / 1000);
    screen = new Float32Array(count * 3);
    order = Uint16Array.from({ length: count }, (_, i) => i);
    topics.forEach((topic, t) => {
      const members = [...order].filter((i) => topicOf[i] === t);
      topic.members = members;
      topic.size = members.length;
      topic.at = [0, 1, 2].map((axis) => median(members.map((i) => points[i * 3 + axis])));
      topicButtons[t].querySelector("b").textContent = number.format(members.length);
    });
    sprites = topicButtons.map((button) => sprite(getComputedStyle(button).getPropertyValue("--topic")));
    for (const button of [...topicButtons, ...familyButtons]) button.disabled = false;
    // One bar for each academic year, with a gap where the archive has none.
    const starts = data.years.map((name) => parseInt(name));
    slots = Array.from({ length: starts.at(-1) - starts[0] + 1 }, (_, n) => starts.indexOf(starts[0] + n));
    slider.max = slots.length;
    bars.replaceChildren(...slots.map(() => document.createElement("i")));
    countYears();
  }
  const inTopic = (i) => topic >= 0 ? topicOf[i] === topic : !family || topics[topicOf[i]].family === family;
  // Recalculate which points stay bright after any filter changes.
  function light() {
    const wanted = year ? slots[year - 1] : -1;
    for (let i = 0; i < count; i++)
      lit[i] = near ? near.has(i) : inTopic(i) && (!year || data.year[i] === wanted);
  }
  function countYears() {
    const totals = new Array(data.years.length).fill(0);
    for (let i = 0; i < count; i++) if (inTopic(i)) totals[data.year[i]]++;
    const most = Math.max(...totals);
    [...bars.children].forEach((bar, n) => {
      const index = slots[n];
      bar.style.height = (index < 0 ? 0 : totals[index] / most * 100) + "%";
      bar.classList.toggle("on", year === n + 1);
    });
  }
  // The axes of this projection have no units. The cube only shows depth.
  function drawCube() {
    context.lineWidth = 1;
    context.strokeStyle = "#9ce5d6";
    for (let a = 0; a < 8; a++)
      for (const bit of [1, 2, 4]) {
        if (a & bit) continue;
        const [from, to] = [a, a | bit].map((n) => project(...[1, 2, 4].map((side) => (n & side ? 0.85 : -0.85))));
        context.globalAlpha = Math.max(0.06, Math.min(0.4, ((from[2] + to[2]) / 2 - 0.7) * 0.6));
        context.beginPath();
        context.moveTo(from[0], from[1]);
        context.lineTo(to[0], to[1]);
        context.stroke();
      }
    context.globalAlpha = 1;
  }
  function label(text, x, y, boxes, size = 15) {
    context.font = `650 ${size}px Source, sans-serif`;
    const w = context.measureText(text).width;
    x = Math.max(8, Math.min(width - w - 8, x - w / 2));
    y = Math.max(size + 6, Math.min(height - 8, y));
    const free = (top) => !boxes.some((b) => x < b[2] + 8 && x + w > b[0] - 8 && top - size < b[3] + 4 && top > b[1] - 4);
    y = [y, y - 24, y + 24].find(free);
    if (y === undefined) return;
    boxes.push([x, y - size, x + w, y]);
    context.lineWidth = 5;
    context.lineJoin = "round";
    context.strokeStyle = "#0c2f3a";
    context.strokeText(text, x, y);
    context.fillStyle = "#fff";
    context.fillText(text, x, y);
  }
  function draw() {
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < count; i++)
      screen.set(project(points[i * 3], points[i * 3 + 1], points[i * 3 + 2]), i * 3);
    drawCube();
    order.sort((a, b) => screen[a * 3 + 2] - screen[b * 3 + 2]);
    const base = width < 480 ? 1.7 : 2.3;
    for (const i of order) {
      const depth = screen[i * 3 + 2];
      const faded = !lit[i];
      const r = base * depth * Math.sqrt(view.zoom) * (faded ? 1 : near ? 1.9 : year ? 1.5 : 1);
      context.globalAlpha = faded ? 0.1 : Math.min(1, Math.max(0.3, (depth - 0.65) * 1.5));
      if ((near || year) && !faded) context.globalAlpha = 1;
      context.drawImage(sprites[topicOf[i]], screen[i * 3] - r, screen[i * 3 + 1] - r, r * 2, r * 2);
    }
    context.globalAlpha = 1;
    const boxes = [];
    if (query) {
      const ends = ["es", "en"].map((lang) => {
        const [x, y] = project(...query[lang].at.map((v) => v / 1000));
        context.strokeStyle = "#ffffffa0";
        context.lineWidth = 1.2;
        context.setLineDash(lang === "en" ? [5, 5] : []);
        context.beginPath();
        for (const i of query[lang].near) {
          context.moveTo(x, y);
          context.lineTo(screen[i * 3], screen[i * 3 + 1]);
        }
        context.stroke();
        return { x, y, text: query[lang].q };
      });
      context.setLineDash([]);
      ends.sort((a, b) => a.y - b.y).forEach(({ x, y, text }, i) => {
        context.beginPath();
        context.arc(x, y, 7, 0, Math.PI * 2);
        context.fillStyle = "#fff";
        context.fill();
        context.lineWidth = 3;
        context.strokeStyle = "#0c2f3a";
        context.stroke();
        label(text, x, i ? y + 28 : y - 15, boxes, 16);
      });
    } else {
      for (const item of [...topics].sort((a, b) => b.size - a.size)) {
        if (family && family !== item.family) continue;
        if (topic >= 0 && topics[topic] !== item) continue;
        const [x, y] = project(...item.at);
        label(item.name, x, y, boxes, width < 480 ? 13 : 15);
      }
    }
    if (hovered >= 0) {
      context.beginPath();
      context.arc(screen[hovered * 3], screen[hovered * 3 + 1], 7, 0, Math.PI * 2);
      context.lineWidth = 2;
      context.strokeStyle = "#fff";
      context.stroke();
      placeTip();
    }
  }
  function tick(now) {
    frame = 0;
    const step = Math.min(50, now - last || 16);
    last = now;
    if (spinning) goal.yaw += step * 0.00012;
    let moving = spinning;
    const ease = still.matches ? 1 : 1 - Math.exp(-step / 110);
    for (const key in view) {
      const gap = goal[key] - view[key];
      if (Math.abs(gap) > 0.0005) moving = true;
      view[key] += gap * ease;
    }
    draw();
    if (moving) redraw();
  }
  function redraw() {
    if (data && visible && !frame) frame = requestAnimationFrame(tick);
  }
  function resize() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    width = stage.clientWidth;
    height = stage.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    redraw();
  }
  function spin(on) {
    spinning = on;
    const [pause, rotate] = spinButton.children;
    pause.hidden = !on;
    rotate.hidden = on;
    redraw();
  }
  function zoom(factor) {
    goal.zoom = Math.max(0.7, Math.min(6, goal.zoom * factor));
    redraw();
  }
  function turn(yaw, pitch) {
    goal.yaw += yaw;
    goal.pitch = Math.max(-1.4, Math.min(1.4, goal.pitch + pitch));
    spin(false);
  }
  function placeTip() {
    const x = screen[hovered * 3], y = screen[hovered * 3 + 1];
    const left = Math.max(8, Math.min(width - tip.offsetWidth - 8, x - tip.offsetWidth / 2));
    const above = y - tip.offsetHeight - 14;
    tip.style.transform = `translate(${left}px, ${above < 8 ? y + 14 : above}px)`;
  }
  function hover(event) {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left, y = event.clientY - box.top;
    let best = -1, distance = 18 ** 2;
    for (let i = 0; i < count; i++) {
      if (!lit[i]) continue;
      const d = (screen[i * 3] - x) ** 2 + (screen[i * 3 + 1] - y) ** 2;
      if (d < distance) { distance = d; best = i; }
    }
    if (best === hovered) return;
    hovered = best;
    tip.hidden = best < 0;
    if (best >= 0) {
      tip.firstElementChild.textContent = topics[topicOf[best]].name;
      tip.lastElementChild.textContent = bodies[data.body[best]] + ", " + range(data.years[data.year[best]]);
    }
    redraw();
  }
  function leave() {
    if (hovered < 0) return;
    hovered = -1;
    tip.hidden = true;
    redraw();
  }
  // The middle of some points and the zoom that fits most of them.
  function frameOn(members, limit) {
    const [x, y, z] = [0, 1, 2].map((axis) => median(members.map((i) => points[i * 3 + axis])));
    const reach = members
      .map((i) => Math.hypot(points[i * 3] - x, points[i * 3 + 1] - y, points[i * 3 + 2] - z))
      .sort((a, b) => a - b)[Math.floor((members.length - 1) * 0.8)];
    goal = { ...goal, x, y, z, zoom: Math.max(home.zoom, Math.min(limit, 0.7 / Math.max(0.1, reach))) };
  }
  function describe() {
    about.hidden = topic < 0;
    if (topic < 0) return;
    const { name, members, size } = topics[topic];
    const senate = members.filter((i) => data.body[i] === "0").length;
    const share = Math.max(senate, size - senate) / size;
    const body = bodies[senate * 2 >= size ? 0 : 1];
    const tally = {};
    for (const i of members) tally[data.year[i]] = (tally[data.year[i]] || 0) + 1;
    const [busiest, most] = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
    const percent = Math.min(99, Math.round(share * 100));
    const [title, text] = about.firstElementChild.children;
    title.textContent = name + ".";
    text.textContent = spanish
      ? `${number.format(size)} certificaciones. ${share === 1 ? "Todas son" : `El ${percent}% es`} ${body === bodies[0] ? "del " : "de la "}${body}. El año con más fue ${range(data.years[busiest])}, con ${most}.`
      : `${number.format(size)} certifications. ${share === 1 ? "All" : percent + "%"} came from the ${body}. The busiest year was ${range(data.years[busiest])}, with ${most}.`;
  }
  function refresh() {
    familyButtons.forEach((button) => button.setAttribute("aria-pressed",
      String(topic < 0 && button.parentElement.dataset.family === family)));
    topicButtons.forEach((button, t) => button.setAttribute("aria-pressed", String(t === topic)));
    if (!query) everything.checked = !family && topic < 0 && !year;
    light();
    countYears();
    describe();
    leave();
    redraw();
  }
  function clearQuery() {
    if (query) setQuery(-1);
  }
  function pick(nextFamily, nextTopic) {
    clearQuery();
    family = nextFamily;
    topic = nextTopic;
    if (topic >= 0) frameOn(topics[topic].members, 2.6);
    else goal = { ...home, yaw: goal.yaw, pitch: goal.pitch };
    refresh();
  }
  function setYear(next) {
    if (next) clearQuery();
    year = next;
    slider.value = next;
    let text = allYears;
    if (next) {
      const index = slots[next - 1];
      const start = parseInt(data.years[0]) + next - 1;
      const matches = index < 0 ? 0 : data.year.filter((y, i) => y === index && inTopic(i)).length;
      text = `${range(`${start}-${start + 1}`)}: ${number.format(matches)}`;
    }
    yearLabel.textContent = text;
    slider.setAttribute("aria-valuetext", text);
    refresh();
  }
  function showAll() {
    family = null;
    topic = -1;
    play(false);
    setQuery(-1);
    setYear(0);
  }
  function play(on) {
    clearInterval(playing);
    playing = 0;
    const [start, stop] = playButton.children;
    start.hidden = on;
    stop.hidden = !on;
    if (!on) return;
    setYear(year < slots.length ? year + 1 : 1);
    playing = setInterval(() => {
      if (!visible) return;
      if (year < slots.length) return setYear(year + 1);
      play(false);
      setYear(0);
    }, 900);
  }
  function setQuery(index) {
    leave();
    query = data.queries[index] || null;
    near = query && new Set([...query.es.near, ...query.en.near]);
    result.hidden = !query;
    if (!query) {
      goal = { ...home, yaw: goal.yaw };
      refresh();
      return;
    }
    family = null;
    topic = -1;
    play(false);
    setYear(0);
    // Frame both searches and everything they reach.
    const all = [query.es.at, query.en.at].map((p) => p.map((v) => v / 1000));
    for (const i of near) all.push([...points.subarray(i * 3, i * 3 + 3)]);
    const [x, y, z] = [0, 1, 2].map((axis) => {
      const values = all.map((p) => p[axis]);
      return (Math.min(...values) + Math.max(...values)) / 2;
    });
    const reach = Math.max(...all.map((p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z)));
    goal = { ...goal, x, y, z, zoom: Math.min(3.2, 0.85 / reach) };
    const [es, en] = result.querySelectorAll(".space-pair span");
    es.textContent = query.es.q;
    en.textContent = query.en.q;
    result.querySelector("b").textContent = query.shared.length;
    result.querySelector("ul").replaceChildren(...query.shared.map((record) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = "https://certificaciones.rcm.upr.edu/certificaciones/" + record.id + "/";
      link.textContent = bodies[record.body] + (spanish ? ", núm. " : ", no. ") + record.number + ", " + range(record.year);
      item.append(link);
      return item;
    }));
    redraw();
  }

  let drag = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (!data || !event.isPrimary || event.button) return;
    drag = [event.clientX, event.clientY];
    canvas.setPointerCapture(event.pointerId);
    hover(event);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!data || !event.isPrimary) return;
    if (!drag) return hover(event);
    const x = event.clientX - drag[0], y = event.clientY - drag[1];
    if (!x && !y) return;
    leave();
    drag = [event.clientX, event.clientY];
    turn(x * 0.007, y * 0.007);
  });
  for (const type of ["pointerup", "pointercancel"])
    canvas.addEventListener(type, () => { drag = null; });
  canvas.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") leave();
  });
  canvas.addEventListener("keydown", (event) => {
    if (!data || event.ctrlKey || event.metaKey || event.altKey) return;
    const turns = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] };
    if (turns[event.key]) turn(...turns[event.key]);
    else if (event.key === "+" || event.key === "=") zoom(1.3);
    else if (event.key === "-") zoom(1 / 1.3);
    else return;
    event.preventDefault();
  });
  figure.querySelector(".space-view").addEventListener("click", (event) => {
    const action = event.target.closest("button")?.dataset.view;
    if (action === "spin") spin(!spinning);
    else if (action === "in") zoom(1.3);
    else if (action === "out") zoom(1 / 1.3);
    else if (action === "reset") {
      showAll();
      // Take the short way back instead of unwinding every turn.
      view.yaw = goal.yaw = view.yaw % (Math.PI * 2);
      goal = { ...home };
      redraw();
    }
  });
  for (const button of familyButtons)
    button.addEventListener("click", () => {
      const key = button.parentElement.dataset.family;
      pick(family === key && topic < 0 ? null : key, -1);
      if (year) setYear(year);
    });
  topicButtons.forEach((button, t) => button.addEventListener("click", () => {
    pick(null, topic === t ? -1 : t);
    if (year) setYear(year);
  }));
  slider.addEventListener("input", () => {
    play(false);
    setYear(+slider.value);
  });
  playButton.addEventListener("click", () => play(!playing));
  figure.querySelector(".space-queries").addEventListener("change", (event) => {
    if (event.target === everything) showAll();
    else setQuery(+event.target.value);
  });

  async function load() {
    const status = figure.querySelector(".space-status");
    try {
      const response = await fetch(source);
      if (!response.ok) throw Error(response.status);
      data = await response.json();
      prepare();
      for (const name of [".space-queries", ".space-tools"]) figure.querySelector(name).hidden = false;
      spin(spinning);
      setQuery(+(figure.querySelector('[name="space-query"]:checked') || everything).value);
    } catch (error) {
      data = undefined;
      figure.querySelector(".space-error").hidden = false;
      console.error(error);
    }
    status.hidden = true;
  }
  let requested = false;
  new ResizeObserver(resize).observe(stage);
  // Fetch the points shortly before the map appears; stop drawing off screen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    if (visible && !requested) {
      requested = true;
      load();
    }
    redraw();
  }, { rootMargin: "300px" }).observe(stage);
})();
