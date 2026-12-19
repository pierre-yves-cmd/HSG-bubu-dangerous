// Luma & Pip. Coordinates are relative to the contact point of the feet.
const ink = "#302038",
  cream = "#fff8e9",
  white = "#fffef9",
  shade = "#e4c4ae",
  red = "#f43e35",
  garnet = "#ae1f3a",
  gold = "#ffb426",
  peach = "#ff9580";
const paths = new Map();
export function hero(c, x, y, size, time, pose) {
  const run = pose === "run",
    idle = pose === "idle",
    up = pose === "up",
    down = pose === "down",
    dead = pose === "dead",
    t = time,
    wave = Math.sin(t * 5),
    stride = run ? Math.sin(t * 17) : 0;
  function group(x, y, r, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    fn();
    c.restore();
  }
  function draw(p, f, w) {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (w) {
      c.lineWidth = w;
      c.strokeStyle = ink;
      c.stroke(p);
    }
  }
  function shape(s, f, w = 0) {
    if (!paths.has(s)) paths.set(s, new Path2D(s));
    draw(paths.get(s), f, w);
  }
  function oval(x, y, a, b, f, w = 0, r = 0) {
    const p = new Path2D();
    p.ellipse(x, y, a, b, r, 0, Math.PI * 2);
    draw(p, f, w);
  }
  c.save();
  c.translate(x, y);
  c.scale(size / 200, size / 200);
  c.lineCap = c.lineJoin = "round";
  // Pip follows the arc with a slight delay.
  group(
    -107 + 4 * Math.cos(4 * t),
    -109 + 9 * wave + (up ? 32 : down ? -12 : 0),
    wave * 0.12,
    () => {
      shape("M-16 -2 Q-43 -17 -33 4 Q-32 12 -16 11Z", gold, 4);
      shape("M-6 -17 C-21 -31 -3 -35 2 -22 Q16 -32 10 -16", gold, 4);
      oval(0, 0, 24, 22, gold, 5);
      oval(0, -4, 21, 17, "#ffe960");
      oval(5, 10, 14, 9, "#fff6b8");
      oval(-18, 1, 16, 9, "#ffcb28", 4, 0.3 + 0.98 * Math.sin(t * 22));
      oval(9, -5, 4, 6, ink);
      oval(10, -7, 1.6, 2, white);
      oval(4, 3, 5, 3, "#ff9049");
      shape("M19 -4 Q41 0 19 6Z", "#ff7731", 3);
    },
  );
  // Each leg lifts only on its return stroke.
  for (const s of [-1, 1]) {
    const reach = idle || dead ? s * 18 : run ? stride * s * 33 : s * 28;
    const lift = run
      ? Math.max(0, s * Math.cos(t * 17)) * 17
      : up && s < 0
        ? 15
        : down && s > 0
          ? 7
          : 0;
    group(reach, -11 - lift, idle || dead ? 0 : -reach * 0.012, () => {
      oval(0, -3, 19, 13, shade, 6);
      oval(2, -6, 16, 9, cream);
    });
  }
  const bounce = idle ? wave * 2 : run ? -Math.abs(stride) * 7 : dead ? 7 : 0;
  group(0, bounce, up ? -0.09 : run ? 0.105 : down ? 0.06 : 0, () => {
    // Trailing silk, split at its hem.
    group(-19, -62, down ? 0.42 : up ? -0.33 : idle ? -0.24 : 0.04, () => {
      group(-5, 0, 0.1 * Math.sin(t * 11), () => {
        shape(
          "M0 -7 C-34 -28 -52 6 -91 -14 L-78 3 L-94 15 C-57 32 -33 1 1 15Z",
          garnet,
          6,
        );
        shape(
          "M-2 -4 C-38 -23 -51 9 -84 -9 L-73 4 L-81 9 C-50 17 -38 -3 -2 6Z",
          red,
        );
        shape("M-64 -1 L-58 -1 L-63 17 L-69 17Z", gold);
      });
    });
    oval(0, -39, 36, 33, shade, 6);
    oval(3, -38, 30, 27, cream);
    oval(6, -33, 17, 17, white);
    for (const s of [-1, 1]) {
      const arm = idle
        ? s > 0
          ? -1.98
          : 0.45
        : up
          ? -1.5
          : down
            ? -1.13
            : dead
              ? 0.1
              : stride * s * 1.1;
      group(s * 27, -51, arm * s, () => {
        oval(0, 13, 12, 22, shade, 5);
        oval(0, 11, 10, 18, cream);
      });
    }
    shape(
      "M-34 -71 Q-4 -54 33 -72 Q45 -56 32 -51 Q7 -39 -33 -50 Q-45 -54 -34 -71Z",
      garnet,
      5,
    );
    shape("M-34 -64 Q3 -52 35 -66 L34 -57 Q3 -44 -35 -57Z", red);
    oval(-22, -55, 9, 9, gold, 3);
    oval(-24, -58, 3, 3, "#fff3a2");
    group(
      run ? 7 : 2,
      -105,
      idle ? -0.075 + 0.035 * wave : dead ? 0.21 : down ? 0.07 : 0,
      () => {
        for (const s of [-1, 1]) {
          const lag = run
            ? -0.58 + 0.14 * Math.cos(t * 17)
            : up
              ? -0.45
              : down
                ? 0.07
                : dead
                  ? -0.86
                  : 0.06 * wave;
          group(22 * s, -30, s * 0.26 + lag, () => {
            oval(0, -28, 18, 39, shade, 6);
            oval(0, -31, 16, 35, cream);
            oval(0, -27, 9, 27, "#f68c83");
            oval(1, -23, 7, 23, "#ffb5a2");
          });
        }
        shape(
          "M-55 -4 C-53 -59 47 -64 54 -5 C72 23 48 49 1 49 C-49 49 -73 26 -55 -4Z",
          shade,
          6,
        );
        shape(
          "M-53 -4 C-48 -57 46 -60 52 -4 C68 22 42 41 2 41 C-37 41 -68 25 -53 -4Z",
          cream,
        );
        oval(8, 21, 24, 17, white);
        for (const s of [-1, 1]) {
          group(8 + s * 24, 7, 0, () => {
            oval(s * 11, 14, 10, 6, peach);
            if (dead) shape("M-6 -6 L6 6 M-6 6 L6 -6", null, 4);
            else if (idle && t % 3.4 > 3.25) shape("M-8 2 Q0 -5 8 2", null, 4);
            else {
              oval(0, 0, 8.5, 12, ink);
              oval(1, 7, 5, 3, "#975044");
              oval(-2, -5, 3.8, 4, white);
              oval(4, 3, 1.6, 1.6, white);
            }
          });
        }
        if (up || dead) oval(9, 24, 4, 5, ink);
        else {
          shape("M2 20 Q9 38 16 20Z", peach, 3);
          shape("M-2 18 Q2 24 9 18 Q15 24 20 18", null, 3);
        }
        oval(9, 15, 4, 3, ink);
        // Brass goggles sit above the eyes, with reflected sky.
        group(1, -35, 0.06, () => {
          shape(
            "M-55 21 Q-66 3 -48 -5 L47 -7 Q58 -3 53 15 Q8 -8 -55 21Z",
            "#9a522e",
            5,
          );
          oval(5, -1, 14, 6, gold, 4);
          for (const s of [-1, 1]) {
            group(5 + 25 * s, 0, 0.13 * s, () => {
              oval(0, 0, 23, 20, "#d86422", 5);
              oval(0, -2, 21, 17, "#ffdc55");
              oval(0, 0, 15, 14, "#174663", 3);
              oval(0, 4, 13, 9, "#15869c");
              shape(
                "M-13 0 Q-10 -14 5 -12 L-11 7Z M-6 11 L9 -9 L12 -5 L0 12Z",
                "#68e4e6",
              );
              oval(-6, -6, 4, 3, white);
            });
          }
        });
      },
    );
  });
  c.restore();
}
