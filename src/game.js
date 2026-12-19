// Fixed 120 Hz. Map coordinates are in tenths of a metre, measured at trap centres.
// [centre, trap, width, optional offset of the high gem]
const routes = [
  [
    [530, "spike", 38],
    [1030, "spike", 58],
    [1490, "gap", 86],
    [1920, "ceiling", 130],
    [2350, "pop", 52],
    [2730, "spike", 48, 30],
    [3190, "gap", 102],
    [3590, "rock", 58],
    [4070, "pop", 68, -29],
    [4460, "ceiling", 122],
  ],
  [
    [360, "rock", 64],
    [725, "pop", 62],
    [1040, "gap", 110],
    [1370, "ceiling", 136],
    [1660, "spike", 76, 26],
    [1980, "pop", 76, -26],
    [2390, "gap", 118],
    [2790, "rock", 68],
    [3120, "ceiling", 158],
    [3430, "pop", 74, 24],
    [3750, "spike", 88],
    [4150, "gap", 120],
    [4470, "pop", 80, -18],
  ],
  [
    [350, "gap", 126],
    [660, "pop", 88],
    [960, "rock", 70],
    [1270, "ceiling", 135],
    [1540, "spike", 88, -20],
    [1840, "gap", 132],
    [2140, "pop", 80, 26],
    [2460, "ceiling", 165],
    [2720, "rock", 76],
    [3030, "pop", 92],
    [3330, "gap", 136],
    [3660, "ceiling", 160],
    [3920, "spike", 90, 24],
    [4220, "rock", 74],
    [4520, "pop", 90, -21],
  ],
];
const span = 4800;
const heights = { spike: 36, rock: 0, gap: 0, pop: 4, ceiling: 230, gem: 24 };

function load(g, section) {
  function add(center, type, w, y) {
    g.objects.push({
      center,
      type,
      w,
      x: center - w / 2,
      y,
      h: type === "rock" ? w : heights[type],
      taken: false,
    });
  }
  for (const [pos, type, width, offset = 0] of routes[section % 3]) {
    const center = section * span + pos;
    add(center, type, width, type === "ceiling" ? 73 : 0);
    add(
      center + offset,
      "gem",
      24,
      type === "ceiling" ? 15 : offset ? 157 : 132,
    );
  }
}

export function create() {
  const g = {
    x: 0,
    y: 0,
    vy: 0,
    world: 0,
    section: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    gems: 0,
    dead: false,
    objects: [],
    speed: 245,
    tick: 0,
    buffer: 0,
    bonus: 0,
    flight: 0,
  };
  load(g, 0);
  load(g, 1);
  return g;
}

export function jump(g) {
  if (!g.dead) g.buffer = 12;
}

export function step(g) {
  if (g.dead) return;
  g.tick++;
  g.x += g.speed / 120;
  if (g.x >= (g.section + 1) * span) {
    g.section++;
    g.world = g.section % 3;
    g.speed = Math.min(335, 245 + 15 * g.section);
    g.objects = g.objects.filter((o) => o.center > g.x - 450);
    load(g, g.section + 1);
  }
  if (g.buffer && !g.flight) {
    g.flight = 96;
    g.buffer = 0;
  }
  if (g.buffer) g.buffer--;
  if (g.flight) {
    const t = 1 - --g.flight / 96;
    g.y = 448 * t * (1 - t);
    g.vy = g.flight ? 560 * (1 - 2 * t) : 0;
  }

  for (const o of g.objects) {
    const d = o.center - g.x;
    if (o.taken || d < -300 || d > 1700) continue;
    if (o.type === "rock")
      o.x = o.center - o.w / 2 + Math.min(110, Math.max(-110, d * 0.28));
    if (o.type === "pop") o.h = Math.max(4, Math.min(42, (168 - d) * 1.3));
    if (o.type === "gem" && d < -24) {
      if (!o.missed) {
        o.missed = true;
        g.combo = 0;
      }
      continue;
    }
    // Smaller hurtbox than the silhouette. Ears, scarf and toes are forgiving.
    if (g.x + 12 < o.x || g.x - 12 > o.x + o.w) continue;
    if (o.type === "gem") {
      if (g.y + 46 >= o.y && g.y <= o.y + o.h) {
        o.taken = true;
        g.gems++;
        g.combo = Math.min(5, g.combo + 1);
        g.maxCombo = Math.max(g.maxCombo, g.combo);
        g.bonus += 25 * g.combo;
      }
    } else if (
      o.type === "gap"
        ? !g.flight && Math.abs(d) < o.w / 2 - 5
        : g.y < o.y + o.h - 3 && g.y + 41 > o.y
    ) {
      g.dead = o.type;
      break;
    }
  }
  g.score = Math.floor(g.x / 10) + g.bonus;
}
