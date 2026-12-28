// Rolls waves through the sea lines on the homepage map, toward the shore.
// data/README.md explains how coast.webp was made. Without WebGL 2, or with
// reduced motion, the still image stays in place.
(() => {
  const atlas = document.querySelector(".hero .atlas");
  const lines = atlas.querySelector(".waves");
  const coast = new URL("images/coast.webp", document.currentScript.src);
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const vertex = `#version 300 es
    in vec2 corner;
    out vec2 at;
    void main() {
      at = corner * vec2(1250, 850);
      gl_Position = vec4(corner, 0, 1);
    }`;
  // Positions are pixels of waves.webp, measured from its center, north up.
  const fragment = `#version 300 es
    precision highp float;
    in vec2 at;
    out vec4 color;
    uniform float time, effect;
    uniform sampler2D waves, coast;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3. - 2. * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
        mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    vec2 onSea(vec2 p) { return vec2(p.x / 2500. + .5, .5 - p.y / 1700.); }
    float offshore(vec2 p) {
      float d = texture(coast, onSea(p)).r;
      return d * d * 1000.;
    }
    void main() {
      float d = offshore(at);
      vec2 e = vec2(9, 0);
      vec2 away = vec2(offshore(at + e.xy) - offshore(at - e.xy), offshore(at + e.yx) - offshore(at - e.yx));
      away /= max(length(away), 1.);
      // Noise keeps the waves from reaching the whole coast at once.
      float phase = d * .034 + time * .95 + noise(at / 260. + time * .03) * 4.;
      float crest = pow(.5 + .5 * sin(phase), 3.) * effect;
      vec2 moved = at + away * cos(phase) * 5.5 * effect * smoothstep(0., 40., d);
      float line = texture(waves, onSea(moved)).a;
      // .26 is the opacity of the still image.
      float a = line * (.26 - .07 * effect + crest * .5) + crest * .05;
      color = vec4(vec3(.153, .573, .557) * a, a);
    }`;

  function load(source) {
    const image = new Image();
    image.src = source;
    return image.decode().then(() => image);
  }
  function compile(gl) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    return program;
  }

  let started = false, running = false;
  async function start() {
    if (started || still.matches) return;
    started = true;
    const canvas = document.createElement("canvas");
    canvas.className = "waves";
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return;
    const images = await Promise.all([load(lines.src), load(coast)]);
    const program = compile(gl);
    gl.useProgram(program);
    const uniform = (name) => gl.getUniformLocation(program, name);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    ["waves", "coast"].forEach((name, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[unit]);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(uniform(name), unit);
    });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const [timeAt, effectAt] = ["time", "effect"].map(uniform);

    let time = 0, effect = 0, visible = false, frame = 0, last = 0;
    function draw() {
      const ratio = Math.min(2, devicePixelRatio || 1);
      const width = Math.round(canvas.clientWidth * ratio);
      const height = Math.round(canvas.clientHeight * ratio);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform1f(timeAt, time);
      gl.uniform1f(effectAt, effect);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function tick(now) {
      frame = requestAnimationFrame(tick);
      // Slow waves look the same at 30 frames a second and save battery.
      if (now - last < 30) return;
      const step = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += step;
      effect += (1 - effect) * (1 - Math.exp(-step * 2));
      draw();
    }
    function run(on) {
      running = on;
      atlas.classList.toggle("live", on);
      update();
    }
    function update() {
      cancelAnimationFrame(frame);
      frame = running && visible ? requestAnimationFrame(tick) : 0;
    }
    canvas.addEventListener("webglcontextlost", () => run(false));
    still.addEventListener("change", () => run(!still.matches && !gl.isContextLost()));
    lines.after(canvas);
    draw();
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(canvas);
    run(!still.matches);
  }
  const begin = () => start().catch(console.error);
  if (document.readyState === "complete") begin();
  else addEventListener("load", begin);
  still.addEventListener("change", begin);
})();
