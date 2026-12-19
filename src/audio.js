// One transport and two independent buses. No audio resources before a gesture.
let ctx,
  master,
  band,
  effects,
  timer,
  next,
  beat,
  world = 0,
  active = false;
let levels = [1, 1, 1],
  gems = 0;
const voices = new Map();
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

function syncVisibility() {
  if (!ctx) return;
  if (document.hidden) {
    stopBand();
    ctx.suspend().catch(() => {});
  } else {
    ctx.resume().catch(() => {});
    syncBand();
  }
}

export function unlock() {
  if (!ctx) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    try {
      ctx = new Context({ latencyHint: "interactive" });
    } catch {
      return;
    }
    master = ctx.createGain();
    band = ctx.createGain();
    effects = ctx.createGain();
    band.connect(master);
    effects.connect(master);
    master.connect(ctx.destination);
    document.addEventListener("visibilitychange", syncVisibility);
    settings(...levels);
  }
  if (ctx.state !== "running") syncVisibility();
}

export function settings(music, sfx, volume = 1) {
  levels = [music, sfx, volume].map((v) => Math.min(1, Math.max(0, +v || 0)));
  if (!ctx) return;
  [band, effects, master].forEach((node, i) =>
    node.gain.setTargetAtTime(
      levels[i] * [0.52, 0.86, 0.8][i],
      ctx.currentTime,
      0.012,
    ),
  );
  syncBand();
}

// Attack and exponential decay for plucked strings, wooden keys and falling drums.
function tone(bus, t, f, length, volume, type = "sine", end = f) {
  if (voices.size >= 36) return;
  const src = ctx.createOscillator(),
    env = ctx.createGain();
  src.type = type;
  src.frequency.setValueAtTime(f, t);
  if (end !== f)
    src.frequency.exponentialRampToValueAtTime(end, t + length * 0.76);
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(volume, t + 0.006);
  env.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(env).connect(bus);
  voices.set(src, { bus, env });
  src.onended = () => voices.delete(src);
  src.start(t);
  src.stop(t + length + 0.01);
}

function silence(bus) {
  for (const [src, v] of voices) {
    if (v.bus !== bus) continue;
    const t = ctx.currentTime;
    v.env.gain.cancelScheduledValues(t);
    v.env.gain.setTargetAtTime(0, t, 0.005);
    src.stop(t + 0.025);
    voices.delete(src);
  }
}

// Eight bars. The night temple uses an answering bell, the volcano adds toms.
const roots = [48, 45, 41, 43, 48, 45, 41, 43];
const tune = [
  [76, , , 79, , 81, 79],
  [72, , 76, , , 74, ,],
  [69, , , 72, 76, , , 74],
  [67, , 71, , 74, , , 79],
  [81, , 79, 76, , , 72],
  [76, , , 81, , 84, ,],
  [81, , 76, , 77, , 74],
  [71, , , 74, , 79, 74],
];
function tick() {
  if (next < ctx.currentTime) next = ctx.currentTime;
  while (next < ctx.currentTime + 0.12) {
    const i = beat % 8,
      bar = Math.floor(beat / 8) % 8;
    const dt = [0.41, 0.265, 0.244, 0.212][world + 1];
    const t = next + (i % 2 ? dt * 0.06 : 0);
    const root = roots[bar],
      note = tune[bar][i];
    if (note) {
      tone(band, t, hz(note), 0.51, 0.092, "triangle");
      tone(band, t, hz(note) * 2.01, 0.13, 0.024);
      if (world === 1 || world === -1)
        tone(band, t + 0.18, hz(note + 12), 0.65, 0.022);
    }
    if (i === 0 || i === 5)
      tone(band, t, hz(root - 12), 0.77, 0.16, "triangle");
    if (world >= 0) {
      if (i === 0 || i === 4) tone(band, t, 164, 0.18, 0.16, "sine", 48);
      if (i % 2) tone(band, t, hz(root + 7), 0.22, 0.075);
      if (i === 2 || i === 6) tone(band, t, 690, 0.09, 0.062, "triangle", 300);
      if (world === 2 && [3, 5, 7].includes(i))
        tone(band, t, 235, 0.16, 0.12, "sine", 110);
    }
    next += dt;
    beat++;
  }
}

function stopBand() {
  clearInterval(timer);
  timer = undefined;
  silence(band);
}

function syncBand() {
  if (!ctx) return;
  if (!active || !levels[0] || !levels[2] || document.hidden) return stopBand();
  if (timer !== undefined) return;
  beat = 0;
  next = ctx.currentTime + 0.03;
  tick();
  timer = setInterval(tick, 50);
}

export function play(on, region = 0) {
  if (region !== world) stopBand();
  active = on;
  world = region;
  syncBand();
}

export function fx(name, combo) {
  if (name === "start") gems = 0;
  if (!ctx || document.hidden || !levels[1] || !levels[2]) return;
  const t = ctx.currentTime;
  const hit = (...args) => tone(effects, t, ...args);
  function chime(notes, gap) {
    notes.forEach((n, i) => {
      tone(effects, t + i * gap, hz(n), 0.4, 0.15, "triangle");
      tone(effects, t + i * gap, hz(n) * 2, 0.21, 0.044);
    });
  }
  switch (name) {
    case "jump":
      hit(310, 0.22, 0.155, "sine", 910);
      hit(144, 0.08, 0.105, "triangle", 80);
      break;
    case "land":
      hit(150, 0.12, 0.12, "triangle", 56);
      break;
    case "click":
      hit(620, 0.085, 0.12, "sine", 380);
      break;
    case "start":
      silence(effects);
      chime([60, 67, 76], 0.057);
      break;
    case "gem": {
      const n = [72, 74, 76, 79, 81, 84][
        Math.min(5, Math.max(0, (combo || ++gems) - 1))
      ];
      chime([n, n + 7], 0.061);
      break;
    }
    case "warn":
      hit(420, 0.18, 0.1, "triangle", 344);
      break;
    case "world":
      chime([67, 69, 76, 79], 0.1);
      break;
    case "record":
      chime([72, 76, 79, 84, 88, 91], 0.082);
      break;
    case "dead":
      hit(195, 0.31, 0.23, "sine", 42);
      hit(450, 0.51, 0.15, "triangle", 80);
      break;
  }
}
