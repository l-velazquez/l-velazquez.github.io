// Interface sounds, synthesized so there are no audio files to download.
// They are on unless the visitor turns them off in the header.
(() => {
  const button = document.querySelector("#sound");
  if (!button || !window.AudioContext) return;
  let on = true;
  try {
    on = localStorage.getItem("sound") !== "off";
  } catch {
    /* Preferences last for this page only. */
  }
  let audio;

  const loudness = 2.5;

  // The two notes of Puerto Rico's coquí: a flat "co", then a rising "quí".
  const coqui = (at, pitch, volume) => [
    { at, length: 0.12, hold: 0.07, from: 1160 * pitch, to: 1190 * pitch, volume: volume * 0.8 },
    { at: at + 0.17, length: 0.24, hold: 0.15, from: 1800 * pitch, to: 2350 * pitch, volume },
  ];
  // The pitirre (gray kingbird) also says its name: "pi", "ti", then a trilled "rre".
  const pitirre = [
    { at: 0, length: 0.07, hold: 0.03, from: 3300, to: 3900, volume: 0.035 },
    { at: 0.11, length: 0.07, hold: 0.03, from: 3500, to: 4200, volume: 0.04 },
    ...Array.from({ length: 8 }, (_, i) => ({
      at: 0.22 + i * 0.042,
      length: 0.038,
      hold: 0.016,
      from: 4500 - i * 90,
      to: 3500 - i * 60,
      volume: 0.045 - i * 0.003,
      attack: 0.006,
    })),
  ];

  // Each note: start, length and full-volume hold in seconds, pitch in Hz
  // (gliding to `to`), volume. Noise notes are filtered around their pitch.
  const sounds = {
    // A second coquí answers from farther away.
    coqui: [...coqui(0, 1, 0.065), ...coqui(0.75, 1.07, 0.018)],
    day: pitirre,
    // A key going down, then the lighter tick as it springs back.
    click: [
      { at: 0, length: 0.03, from: 2100, volume: 0.14, attack: 0.001, noise: true },
      { at: 0, length: 0.05, from: 190, to: 120, volume: 0.055, attack: 0.002 },
      { at: 0.075, length: 0.02, from: 3400, volume: 0.07, attack: 0.001, noise: true },
    ],
  };

  function noiseSource() {
    const buffer = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    return source;
  }

  async function play(name) {
    if (!on) return;
    try {
      audio ??= new AudioContext();
      if (audio.state !== "running") await audio.resume();
    } catch {
      return; // A missing sound should never interrupt the page.
    }
    const now = audio.currentTime + 0.01;
    for (const note of sounds[name]) {
      const { at, length, from, to = from, volume, attack = 0.012, hold = 0 } = note;
      const start = now + at;
      const end = start + length;
      const source = note.noise ? noiseSource() : audio.createOscillator();
      const tone = note.noise ? audio.createBiquadFilter() : source;
      if (note.noise) {
        tone.type = "bandpass";
        source.connect(tone);
      }
      const gain = audio.createGain();
      tone.frequency.setValueAtTime(from, start);
      tone.frequency.exponentialRampToValueAtTime(to, end);
      // Fade both ends to avoid clicks.
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume * loudness, start + attack);
      if (hold > attack) gain.gain.setValueAtTime(volume * loudness, start + hold);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);
      tone.connect(gain).connect(audio.destination);
      source.start(start);
      source.stop(end);
    }
  }

  button.setAttribute("aria-pressed", String(on));
  button.addEventListener("click", () => {
    on = !on;
    button.setAttribute("aria-pressed", String(on));
    try {
      localStorage.setItem("sound", on ? "on" : "off");
    } catch {
      /* Preferences last for this page only. */
    }
    play("coqui");
  });

  // Every link and button clicks, except the two with sounds of their own.
  const clicks = (target) =>
    target.closest("a[href], button, summary") &&
    !target.closest("#theme, #sound");
  // A mouse clicks on the way down, so links are heard before the page changes.
  // Touch waits for the tap, because a finger going down may be a scroll.
  let pressed = false;
  document.addEventListener("pointerdown", ({ target, pointerType, button }) => {
    pressed = pointerType === "mouse" && button === 0;
    if (pressed && clicks(target)) play("click");
  });
  document.addEventListener("click", ({ target, detail }) => {
    if (target.closest("#theme")) {
      const dark = document.documentElement.dataset.theme === "dark";
      play(dark ? "coqui" : "day");
    } else if (clicks(target) && !(pressed && detail)) {
      // The keyboard reports a detail of 0.
      play("click");
    }
  });
})();
