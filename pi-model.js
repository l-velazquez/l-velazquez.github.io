// The 3D Raspberry Pi 5 in projects.html. three.js and the model only load
// once the board is on screen, so the other tabs never download them.
const figure = document.querySelector(".pi-board");
const stage = figure.querySelector(".pi-stage");
const canvas = stage.querySelector("canvas");
const status = stage.querySelector(".pi-status");
const error = stage.querySelector(".pi-error");
const tools = figure.querySelector(".pi-tools");
const still = matchMedia("(prefers-reduced-motion: reduce)");

// Camera angles in radians: around the board, then down from straight above.
const views = {
  reset: [0.5, 0.82],
  top: [0, 0.001],
  ports: [1.15, 1.25],
  back: [Math.PI, Math.PI - 0.001],
};
const minZoom = 0.6;
const maxZoom = 5;

async function start() {
  const [three, model] = await Promise.all([
    import("./vendor/three-viewer.js"),
    fetch(new URL("models/raspberry-pi-5.glb", import.meta.url)).then((response) => {
      if (!response.ok) throw Error("Model: HTTP " + response.status);
      return response.arrayBuffer();
    }),
  ]);
  const renderer = new three.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = three.VSMShadowMap;
  const scene = new three.Scene();
  // Even light from all around, plus a dim lamp whose blurred shadows give depth.
  scene.add(new three.HemisphereLight(0xffffff, 0xd5dae0, 2.1));
  const light = new three.DirectionalLight(0xffffff, 1.3);
  light.position.set(-5, 11, 4);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.radius = 9;
  light.shadow.blurSamples = 20;
  light.shadow.normalBias = 0.02;
  light.shadow.bias = -0.0005;
  Object.assign(light.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 5, far: 20 });
  scene.add(light);
  const loader = new three.GLTFLoader().setMeshoptDecoder(three.MeshoptDecoder);
  const { scene: board } = await loader.parseAsync(model, "");
  // Everything is matte, even the metal. A little haze keeps detail in the blacks.
  const haze = new three.Color(0xdfe8f2);
  board.traverse((part) => {
    if (!part.isMesh) return;
    part.material.metalness = 0;
    part.material.roughness = 1;
    part.material.color.lerp(haze, 0.045);
    part.castShadow = part.receiveShadow = true;
  });
  scene.add(board);
  // Neither the board nor the lamp moves, so the shadows are drawn once.
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  // Orthographic, so nothing shrinks with distance and parallel edges stay
  // parallel. Zooming scales the picture; the camera never gets closer.
  const camera = new three.OrthographicCamera(-1, 1, 1, -1, 1, 50);
  const spot = new three.Spherical();
  function place(theta, phi, zoom) {
    camera.position.setFromSpherical(spot.set(25, phi, theta));
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }
  place(...views.reset, 1);

  // Ctrl + wheel is also what a trackpad pinch sends. A plain wheel scrolls the page.
  canvas.addEventListener("wheel", (event) => {
    controls.enableZoom = event.ctrlKey || event.metaKey;
  }, { passive: true });
  const controls = new three.OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableDamping = !still.matches;
  controls.minZoom = minZoom;
  controls.maxZoom = maxZoom;
  controls.autoRotateSpeed = 1.6;
  // Up and down swipes keep scrolling the page on a phone.
  canvas.style.touchAction = "pan-y";

  // Lower the sharpness when a slow device can't keep up. Anything above 25
  // frames a second is left alone, since battery savers often cap it at 30.
  let sharpness = Math.min(devicePixelRatio, 2);
  let slow = 0;
  let frames = 0;
  function pace(milliseconds) {
    slow += milliseconds;
    if (++frames < 12) return;
    if (slow / frames > 40 && sharpness > 0.75) {
      sharpness = Math.max(sharpness * 0.7, 0.75);
      renderer.setPixelRatio(sharpness);
    }
    slow = frames = 0;
  }

  let visible = true;
  let moving = false;
  let frame = 0;
  let last = 0;
  let move = null;
  function draw(now) {
    frame = 0;
    if (moving) pace(now - last);
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (move) {
      const t = Math.min((now - move.start) / move.time, 1);
      const ease = 1 - (1 - t) ** 3;
      place(...move.from.map((value, i) => value + (move.to[i] - value) * ease));
      if (t === 1) move = null;
    }
    const turning = controls.update(seconds);
    renderer.render(scene, camera);
    moving = Boolean(move || turning || controls.autoRotate);
    if (moving) request();
  }
  function request() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }
  controls.addEventListener("change", request);

  const spinButton = tools.querySelector('[data-view="spin"]');
  function spin(on) {
    controls.autoRotate = on;
    const [pause, rotate] = spinButton.children;
    pause.hidden = !on;
    rotate.hidden = on;
    request();
  }
  function go(theta, phi, zoom) {
    spin(false);
    spot.setFromVector3(camera.position);
    // Take the short way around.
    const turn = Math.PI * 2;
    const from = theta - ((((theta - spot.theta + Math.PI) % turn) + turn) % turn) + Math.PI;
    move = {
      from: [from, spot.phi, camera.zoom],
      to: [theta, Math.min(Math.max(phi, 0.001), Math.PI - 0.001), Math.min(Math.max(zoom, minZoom), maxZoom)],
      start: performance.now(),
      time: still.matches ? 1 : 450,
    };
    request();
  }
  // Quick presses add up from where the last one was heading.
  function nudge(theta, phi, zoom) {
    spot.setFromVector3(camera.position);
    const [a, b, c] = move?.to ?? [spot.theta, spot.phi, camera.zoom];
    go(a + theta, b + phi, c * zoom);
  }

  canvas.addEventListener("pointerdown", () => {
    move = null;
    controls.enableZoom = true;
    spin(false);
  }, { capture: true });
  canvas.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const keys = {
      ArrowLeft: [-0.3, 0, 1],
      ArrowRight: [0.3, 0, 1],
      ArrowUp: [0, -0.25, 1],
      ArrowDown: [0, 0.25, 1],
      "+": [0, 0, 1.25],
      "=": [0, 0, 1.25],
      "-": [0, 0, 1 / 1.25],
    };
    if (!keys[event.key]) return;
    event.preventDefault();
    nudge(...keys[event.key]);
  });
  tools.addEventListener("click", (event) => {
    const view = event.target.closest("button")?.dataset.view;
    if (view === "spin") {
      move = null;
      spin(!controls.autoRotate);
    } else if (view === "in") nudge(0, 0, 1.25);
    else if (view === "out") nudge(0, 0, 1 / 1.25);
    else if (view) go(...views[view], 1);
  });

  function resize() {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setPixelRatio(sharpness);
    renderer.setSize(width, height, false);
    // Half the centimeters in view. No corner leaves the frame as the board turns.
    const aspect = width / height;
    const half = Math.max(4.2, 5.6 / aspect);
    camera.top = half;
    camera.bottom = -half;
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    request();
  }
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    moving = false;
    last = performance.now();
    request();
  }).observe(stage);

  resize();
  status.hidden = true;
  tools.hidden = false;
  stage.classList.add("ready");
  spin(!still.matches);
}

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  observer.disconnect();
  start().catch((reason) => {
    console.error(reason);
    status.hidden = true;
    error.hidden = false;
  });
}, { rootMargin: "200px" }).observe(stage);
