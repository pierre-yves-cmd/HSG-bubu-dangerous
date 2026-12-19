// Fixed size repeating landscapes. Only the active biome is retained.
const palettes = [
  [
    "#38b9c9",
    "#ffde89",
    "#ff9d67",
    "#fffadb",
    "#ffdfa0",
    "#91c6ac",
    "#409696",
    "#14646e",
    "#12405a",
    "#09283e",
    "#247969",
    "#89d348",
    "#e4ff83",
    "#88f7ea",
  ],
  [
    "#241b5b",
    "#6256bd",
    "#ee94b0",
    "#ffefcc",
    "#b399e6",
    "#766fc0",
    "#474394",
    "#323375",
    "#232550",
    "#121735",
    "#165b74",
    "#25cbaa",
    "#bbfff1",
    "#76e5ff",
  ],
  [
    "#75294b",
    "#f96642",
    "#ffbd62",
    "#fff2ab",
    "#ffb265",
    "#c96052",
    "#9f3f51",
    "#63304b",
    "#432139",
    "#291633",
    "#8d3847",
    "#ff8357",
    "#ffde72",
    "#ffb53b",
  ],
];
const mod = (n, k) => ((n % k) + k) % k;
function layer(w, h, paint) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  paint(a.getContext("2d"));
  return a;
}
function gradient(c, y, y2, ...colors) {
  const g = c.createLinearGradient(0, y, 0, y2);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function box(c, color, x, y, w, h, r = 0) {
  c.fillStyle = color;
  if (!r) c.fillRect(x, y, w, h);
  else {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
}
function orb(c, color, x, y, r, b = r) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, r, b, 0, 0, Math.PI * 2);
  c.fill();
}
function frond(c, p, x, y, a, size, shade) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(size, size);
  c.fillStyle = p[shade];
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(25, -42, 70, -38, 99, -4);
  c.quadraticCurveTo(80, -10, 71, -4);
  c.lineTo(57, -12);
  c.lineTo(64, -2);
  c.quadraticCurveTo(23, 16, 0, 0);
  c.fill();
  c.fillStyle = p[shade - 1];
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(40, -29, 83, -10);
  c.quadraticCurveTo(46, -24, 0, 0);
  c.fill();
  c.restore();
}
function landscape(p, world) {
  const sky = layer(1200, 640, (c) => {
    box(c, gradient(c, 0, 465, p[0], p[1], p[2]), 0, 0, 1200, 640);
    const glow = c.createRadialGradient(625, 191, 40, 625, 191, 270);
    glow.addColorStop(0, p[3] + "b0");
    glow.addColorStop(1, p[3] + "00");
    box(c, glow, 0, 0, 1200, 640);
    orb(c, p[3], 625, 191, 60);
    if (world === 1)
      for (let i = 0; i < 94; i++)
        orb(
          c,
          p[3],
          mod(i * 313, 1200),
          mod(i * i * 67, 230),
          (i % 4) * 0.48 + 0.4,
        );
    for (const [x, y, s] of [
      [85, 240, 1.3],
      [340, 156, 0.72],
      [750, 277, 1],
      [1080, 180, 1.45],
      [420, 307, 1.45],
      [922, 80, 0.65],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      for (const [dx, dy, r] of [
        [-60, -19, 23],
        [-22, -32, 41],
        [22, -21, 27],
        [52, -15, 19],
      ]) {
        orb(c, p[3], dx, dy, r);
        orb(c, p[4], dx, dy + 8, r);
      }
      box(c, p[4], -118, -16, 228, 27, 15);
      box(c, p[3], -144, 18, 119, 4, 2);
      c.restore();
    }
  });
  const far = layer(1200, 640, (c) => {
    for (let i = -1; i < 13; i++) {
      const y = 275 + mod(i * 71, 12) * 9;
      box(c, p[5], i * 100 - 40, y, 171, 400, 80);
    }
    for (const [x, y, s] of [
      [220, 191, 1.1],
      [730, 264, 0.9],
      [1000, 179, 0.75],
    ]) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      for (let j = 0; j < 8; j++) {
        const w = j === 0 ? 22 : 27 + j * 15,
          top = j * 29;
        box(c, p[6], -w, top, w * 2, 35);
        box(c, p[7], -w, top, w * 0.68, 32);
        box(c, p[6], -w - 5, top - 5, w * 2 + 10, 9, 3);
        box(c, p[5], -w - 4, top - 5, w * 2 + 8, 3);
        if (!j) box(c, p[7], -7, top + 9, 14, 21, 3);
        else
          for (let k = 0; k < 4; k++) box(c, p[5], -11, top + 6 * k + 5, 23, 2);
        for (let k = 0; k < 5; k++)
          orb(c, p[7], -w + k * 6, top + 1, 6, 6 + (k % 3) * 3);
      }
      c.restore();
    }
    box(c, gradient(c, 212, 438, p[5] + "00", p[5]), 0, 212, 1200, 430);
  });
  const near = layer(960, 640, (c) => {
    for (const [x, y, w] of [
      [0, 338, 180],
      [250, 391, 168],
      [552, 295, 205],
      [820, 353, 140],
    ]) {
      box(c, p[7], x, y, w, 355, 12);
      for (let k = 0; k < w; k += 29)
        box(c, p[8], x + k, y + 6, 15, 145 + (k % 7) * 9, 8);
      for (let k = 0; k < w; k += 11) orb(c, p[6], x + k, y, 14, 15 + (k % 17));
      box(c, gradient(c, y, 505, p[13], p[6]), x + 41, y - 5, 49, 260, 5);
      for (let k = 0; k < 4; k++)
        box(
          c,
          p[3] + "78",
          x + 43 + k * 12,
          y - 5,
          5,
          39 + mod(k * 79, 105),
          3,
        );
      for (let k = 0; k < w; k += 11)
        if (k < 36 || k > 94) orb(c, p[7], x + k, y + 3, 14, 13 + (k % 15));
    }
    box(c, gradient(c, 320, 500, p[6] + "00", p[6]), 0, 320, 960, 300);
    for (let i = 0; i < 40; i++) {
      const x = i * 24,
        y = 459 + Math.sin(i * 0.47) * 21;
      orb(c, p[7], x, y + 40, 57);
      frond(c, p, x, y + 14, -0.6 - (i % 4) * 0.35, 0.46 + (i % 3) * 0.14, 7);
    }
    box(c, gradient(c, 460, 585, p[7] + "00", p[9]), 0, 460, 960, 180);
  });
  const corner = layer(270, 305, (c) => {
    for (let i = 0; i < 4; i++) {
      const x = 17 + i * 52,
        y = [240, 175, 84, 108][i];
      c.strokeStyle = p[8];
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x - 9, y * 0.64, x, y);
      c.stroke();
      for (let k = 0; k < 6; k++)
        frond(c, p, x - 3, y - k * 17, k % 2 ? 0.95 : 2.55, 0.22, 8);
    }
    for (let i = 0; i < 8; i++)
      frond(c, p, i * 25 - 14, 0, 1.14 - i * 0.13, 1.22 - i * 0.065, 8);
    for (let i = 0; i < 6; i++)
      frond(c, p, -25, i * 21, 0.65 - i * 0.23, 1.5 - i * 0.1, 9);
  });
  const stone = layer(384, 512, (c) => {
    box(c, p[9], 0, 0, 384, 512);
    for (let j = 0; j < 9; j++)
      for (let i = -1; i < 6; i++) {
        const x = i * 64 + (j % 2) * 32,
          y = 12 + j * 58;
        box(c, p[7], x + 1, y, 62, 56, 8);
        box(c, p[8], x + 1, y + 4, 62, 52, 7);
        if (mod(i + j, 3) === 0) {
          c.save();
          c.translate(x + 32, y + 30);
          c.rotate(Math.PI / 4);
          box(c, p[9], -11, -11, 22, 22, 4);
          box(c, p[7], -6, -6, 12, 12, 2);
          c.restore();
        }
        box(c, p[9], x + 8, y + 12, 7, 5, 2);
      }
    box(c, gradient(c, 26, 175, p[9] + "00", p[9] + "ef"), 0, 20, 384, 500);
    for (let i = 0; i < 32; i++) {
      const y = 22 + ((i * 37) % 15);
      box(c, p[10], i * 12 - 1, 4, 14, y, 7);
      box(c, p[11], i * 12 - 1, 0, 14, y - 6, 7);
    }
    box(c, p[11], 0, 0, 384, 14);
    box(c, p[12], 0, 0, 384, 5);
    for (let i = 0; i < 32; i++)
      box(c, p[12], i * 12, 2, 7, ((i * 11) % 9) + 3, 3);
  });
  return { sky, far, near, corner, stone, p };
}
let active;
function assets(world) {
  const p = palettes[world] || palettes[0];
  if (active?.p !== p) active = landscape(p, world);
  return active;
}
export function scenery(c, w, h, ground, distance, time, world) {
  const { sky, far, near, corner, p } = assets(world);
  c.save();
  box(c, p[9], 0, 0, w, h);
  const scale = ground / 467;
  c.scale(scale, scale);
  const width = w / scale;
  function repeat(image, offset) {
    for (let x = -mod(offset, image.width); x < width; x += image.width)
      c.drawImage(image, Math.floor(x), 0);
  }
  repeat(sky, 625 - width * 0.6);
  repeat(far, 220 - width * 0.31 + distance * 0.09);
  repeat(near, 210 - width * 0.28 + distance * 0.24);
  for (let i = 0; i < 32; i++) {
    const x = mod(i * 157 - distance * 0.3, width),
      y = 345 + Math.sin(time + i) * 13 + ((i * 53) % 99);
    c.globalAlpha = 0.5 + 0.4 * Math.sin(time * 2 + i);
    orb(c, p[3], x, y, 1.6);
  }
  c.globalAlpha = 1;
  const factor = Math.min(1, width / 760);
  c.save();
  c.scale(factor, factor);
  c.drawImage(corner, 0, 0);
  c.restore();
  c.translate(width, 0);
  c.scale(-factor * 0.87, factor * 0.87);
  c.drawImage(corner, 0, 0);
  c.restore();
}
export function floor(c, x, y, width, height, world) {
  const { stone } = assets(world);
  if (width <= 0 || height <= 0) return;
  c.save();
  c.beginPath();
  c.roundRect(x, y, width, height, [7, 7, 0, 0]);
  c.clip();
  const view = c.canvas.width / c.getTransform().a;
  for (
    let i = x + Math.max(0, Math.floor(-x / 384)) * 384;
    i < Math.min(view + 384, x + width);
    i += 384
  )
    c.drawImage(stone, Math.floor(i), y, 385, Math.max(512, height));
  c.restore();
}
