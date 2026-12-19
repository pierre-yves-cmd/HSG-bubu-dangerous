import { floor, scenery } from "./art.js";
import { hero } from "./hero.js";
import { p } from "./store.js";
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d", { alpha: false });
let W, H, S;
function resize() {
  let scale = Math.min(innerWidth / 500, innerHeight / 560);
  W = innerWidth / scale;
  H = innerHeight / scale;
  S =
    scale *
    Math.min(2, devicePixelRatio, 1800 / Math.max(innerWidth, innerHeight));
  canvas.width = Math.round(W * S);
  canvas.height = Math.round(H * S);
}
resize();
addEventListener("resize", resize);
function polygon(a, color, line = "#27213d", width = 3) {
  c.beginPath();
  for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (width) {
    c.strokeStyle = line;
    c.lineWidth = width;
    c.stroke();
  }
}
function star(x, y, r) {
  polygon(
    [
      x,
      y - r,
      x + r * 0.27,
      y - r * 0.25,
      x + r * 0.8,
      y,
      x + r * 0.25,
      y + r * 0.24,
      x,
      y + r,
      x - r * 0.27,
      y + r * 0.25,
      x - r * 0.8,
      y,
      x - r * 0.25,
      y - r * 0.25,
    ],
    "#fff88b",
    "#bd5615",
    r * 0.09,
  );
}
function logo(x, y, z, time) {
  c.save();
  c.translate(x, y + 3 * Math.sin(time * 2));
  c.scale(z, z);
  c.rotate(-0.08);
  c.transform(1, 0, -0.09, 1, 0, 0);
  c.textAlign = "center";
  c.font = "150px Luma, sans-serif";
  for (const [a, b, color] of [
    ["LUMA", 0, "#ffb016"],
    ["RUSH", 114, "#ffede0"],
  ]) {
    let grad = c.createLinearGradient(0, b - 97, 0, b);
    grad.addColorStop(0, b ? "white" : "#fff895");
    grad.addColorStop(0.55, b ? "#fff9e2" : "#ffce21");
    grad.addColorStop(1, b ? "#ffdab1" : "#ff9614");
    for (const [dy, w, col] of [
      [15, 26, "#241736"],
      [0, 25, "#241736"],
      [9, 11, b ? "#df6151" : "#e04b17"],
      [0, 5, color],
    ]) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.strokeText(a, 0, b + dy);
    }
    c.fillStyle = grad;
    c.fillText(a, 0, b);
  }
  star(-210, 32, 25);
  star(204, -70, 30);
  star(219, -109, 12);
  star(-193, 78, 10);
  c.restore();
}
function object(o, x, Y, time) {
  const { w, h, type } = o;
  c.save();
  c.translate(x, Y - o.y);
  if (type === "gem") {
    c.translate(12, -12 + 2 * Math.sin(time * 5));
    c.shadowColor = "#fff373";
    c.shadowBlur = 12;
    polygon([-14, -4, -7, -13, 7, -13, 14, -4, 0, 14], "#12e2ef", "#14274b", 4);
    c.shadowBlur = 0;
    polygon([-13, -4, 13, -4, 0, 13], "#1972da", null, 0);
    polygon([-6, -4, 6, -4, 0, 13], "#66faff", null, 0);
    polygon([-6, -4, 0, -12, 6, -4], "white", null, 0);
    star(-9, -10, 6);
  } else if (type === "rock") {
    c.translate(w / 2, -w / 2);
    c.rotate(-time * 5);
    let a = [];
    for (let i = 0; i < 10; i++)
      a.push(w * 0.5 * Math.cos(0.628 * i), w * 0.5 * Math.sin(0.628 * i));
    polygon(a, "#754458");
    c.scale(0.75, 0.75);
    polygon(a, "#bc7466");
    polygon([-15, -4, 0, -20, 17, 0, 1, 16], "#e04c28");
    star(0, 0, 9);
  } else if (type === "ceiling") {
    polygon([0, -h, w, -h, w, -15, 0, -15], "#554459");
    for (let j = 40; j < h; j += 38) {
      c.fillStyle = "#372941";
      c.fillRect(1, -j, w - 2, 4);
    }
    for (let i = 0; i < w - 19; i += 20)
      polygon([i, -20, i + 10, 0, i + 20, -20], "#ff6640");
  } else {
    let n = Math.round(w / 20),
      d = w / n;
    for (let i = 0; i < n; i++) {
      let k = i * d;
      polygon([k, 0, k + d / 2, -h, k + d, 0], "#ff4437");
      polygon(
        [k + 2, -1, k + d / 2, -h + 4, k + d * 0.48, -3],
        "#ffc880",
        null,
        0,
      );
    }
  }
  c.restore();
}
export function draw(g, home, time, burst) {
  c.setTransform(S, 0, 0, S, 0, 0);
  c.lineJoin = "round";
  const portrait = W <= H,
    Y = H * (home && portrait ? 0.725 : 0.74),
    X = portrait ? 110 : W * 0.24;
  if (p.reduce) time = 0;
  scenery(c, W, H, Y, g.x, time, g.world);
  let left = 0;
  for (const o of g.objects)
    if (!home && o.type === "gap") {
      let x = X + o.x - g.x;
      if (x > W || x + o.w < 0) continue;
      if (x > left) floor(c, left, Y, x - left, H - Y, g.world);
      left = x + o.w;
    }
  if (left < W) floor(c, left, Y, W - left, H - Y, g.world);
  if (home) {
    hero(
      c,
      W * (portrait ? 0.55 : 0.76),
      Y,
      Math.min(
        W * 0.48,
        H * (portrait ? 0.29 : Math.min(0.46, (W / H) * 0.315)),
      ),
      time,
      "idle",
    );
    logo(
      W * (portrait ? 0.5 : 0.34),
      H * (portrait ? 0.264 : 0.337),
      Math.min(
        W * (portrait ? 0.00185 : 0.00104),
        H * (portrait ? 0.00115 : 0.00168),
      ),
      time,
    );
    return;
  }
  for (const o of g.objects) {
    const x = X + o.x - g.x;
    if (!o.taken && o.type !== "gap" && x < W + 50 && x > -220)
      object(o, x, Y, time);
  }
  c.fillStyle = "#13243c66";
  c.beginPath();
  c.ellipse(X, Y, 22, 5, 0, 0, 7);
  c.fill();
  if (!p.reduce)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = "#fff9bc88";
      c.beginPath();
      let u = (time * 3 + i / 6) % 1;
      c.arc(X - 15 - u * 43, Y - 14 * u, 5 * (1 - u), 0, 7);
      c.fill();
    }
  hero(
    c,
    X,
    Y - g.y,
    60,
    time,
    g.dead ? "dead" : !g.flight ? "run" : g.vy > 0 ? "up" : "down",
  );
  if (burst > 0) {
    c.font = "25px Luma";
    c.textAlign = "center";
    c.lineWidth = 4;
    c.strokeStyle = "#152438";
    c.fillStyle = "#fff795";
    let a = "+" + 25 * g.combo,
      b = Y - 185 - 40 * (1 - burst);
    c.strokeText(a, X, b);
    c.fillText(a, X, b);
    if (!p.reduce)
      for (let i = 0; i < 9; i++)
        star(
          X + Math.cos(i * 7) * 70 * (1 - burst),
          Y - 126 + Math.sin(i * 7) * 70 * (1 - burst),
          7 * burst,
        );
  }
}
