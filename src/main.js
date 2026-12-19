import { create, jump, step } from "./game.js";
import { draw } from "./render.js";
import { save, p, daily } from "./store.js";
import { t } from "./lang.js";
import { fx, unlock, play, settings } from "./audio.js";
const $ = (q) => document.querySelector(q),
  head = $("header"),
  menu = $("main");
const paths = {
  sound:
    "M2 9H6L12 4V20L6 15H2Z M15 8Q20 12 15 16L14 14Q17 12 14 10Z M18 4Q27 12 18 20L17 18Q24 12 17 6Z",
  mute: "M2 9H6L12 4V20L6 15H2Z M15 10L17 8L19 10L21 8L23 10L21 12L23 14L21 16L19 14L17 16L15 14L17 12Z",
  full: "M3 3H10V6H6V10H3ZM14 3H21V10H18V6H14ZM3 14H6V18H10V21H3ZM21 14V21H14V18H18V14Z",
  pause: "M5 4H10V20H5ZM14 4H19V20H14Z",
  play: "M5 2L22 12L5 22Z",
  ach: "M5 3H19V5H23Q23 14 16 14L13.5 16V19H18V22H6V19H10.5V16L8 14Q1 14 1 5H5ZM5 7H3Q4 11 6 11ZM19 7L18 11Q20 11 21 7Z",
  settings:
    "M10 1H14L15 4L18 5L21 5L23 9L20 12L23 15L21 19L18 19L15 20L14 23H10L9 20L6 19H3L1 15L4 12L1 9L3 5H6L9 4ZM8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12",
};
const icon = (k) =>
  '<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="' +
  paths[k] +
  '"/></svg>';
const btn = (k, label = t(k), cls = "") =>
  '<button data-k="' + k + '" class="' + cls + '">' + label + "</button>";
const tool = (k) =>
  '<button class="icon" aria-label="' +
  t(k) +
  '" data-k="' +
  k +
  '">' +
  icon(k === "sound" && p.mute ? "mute" : k) +
  "</button>";
let g = create(),
  state = "home",
  returnTo = "home",
  old = 0,
  unlocked = "",
  time = 0,
  last = 0,
  acc = 0,
  burst = 0,
  message = "",
  until = 0;
function mix() {
  settings(p.music, p.sfx, p.mute ? 0 : p.volume);
}
function panel(title, body) {
  menu.innerHTML =
    "<article><strong>" + title + "</strong>" + body + "</article>";
}
function ui() {
  document.documentElement.lang = p.lang;
  head.innerHTML = menu.innerHTML = "";
  const audio = tool("sound"),
    opts =
      audio +
      tool("settings") +
      (document.fullscreenEnabled ? tool("full") : "");
  const primary = (k) => btn(k, icon("play") + t(k), "gold");
  if (state === "home") {
    head.innerHTML =
      btn("ach", icon("ach") + t("best") + " " + p.best) +
      "<span></span>" +
      opts;
    menu.innerHTML =
      primary("play").replace("<button", '<button id="start"') +
      '<div id="hint">' +
      t("hint") +
      "</div>";
  } else if (state === "run") {
    head.innerHTML =
      '<div class="badge" id="score"></div><span></span>' +
      audio +
      tool("pause");
    menu.innerHTML = '<div id="notice"></div>';
  } else if (state === "pause")
    panel("PAUSE", primary("resume") + btn("settings") + btn("home"));
  else if (state === "settings")
    panel(
      t(state),
      ["volume", "music", "sfx"]
        .map(
          (k) =>
            "<label>" +
            t(k) +
            '<input type="range" min="0" max="1" step=".05" data-id="' +
            k +
            '" value="' +
            p[k] +
            '"></label>',
        )
        .join("") +
        "<label>" +
        t("reduce") +
        '<input type="checkbox" data-id="reduce" ' +
        (p.reduce ? "checked" : "") +
        "></label>" +
        btn("lang", p.lang === "fr" ? "English" : "Français") +
        btn("back"),
    );
  else if (state === "ach")
    panel(
      t("ach"),
      "<small>" +
        t("day") +
        " · " +
        p.daily +
        " / " +
        daily() +
        "</small>" +
        awards()
          .map(([k, b]) => (b ? "★ " : "☆ ") + t(k))
          .join("<br>") +
        "<small>" +
        t("runs") +
        " " +
        p.runs +
        " · " +
        p.meters +
        " m · ×" +
        p.combo +
        "</small>Top 5 · " +
        (p.top.join(" / ") || "—") +
        btn("home"),
    );
  else if (state === "end")
    panel(
      t(g.score > old ? "new" : "end"),
      "<strong>" +
        g.score +
        "</strong>" +
        t("best") +
        " " +
        p.best +
        " · " +
        (g.score > old
          ? "+" + (g.score - old)
          : "−" + (old - g.score) + " " + t("left")) +
        "<small>" +
        Math.floor(g.x / 10) +
        " m　 ◆ " +
        g.gems +
        "　 Combo ×" +
        g.maxCombo +
        "</small>" +
        t(g.dead) +
        (unlocked ? "<small>★ " + unlocked + "</small>" : "") +
        primary("retry") +
        btn("home"),
    );
}
const awards = () => [
  ["one", p.meters >= 100],
  ["two", p.combo >= 5],
  ["three", p.total >= 100],
  ["four", p.meters >= 960],
];
function finish() {
  const before = awards();
  old = p.best;
  p.best = Math.max(old, g.score);
  p.runs++;
  p.total += g.gems;
  p.combo = Math.max(p.combo, g.maxCombo);
  p.meters = Math.max(p.meters, Math.floor(g.x / 10));
  p.top = [...p.top, g.score].sort((a, b) => b - a).slice(0, 5);
  let target = daily(),
    won = p.daily < target && g.gems >= target;
  p.daily = Math.max(p.daily, g.gems);
  unlocked =
    awards()
      .filter(([, b], i) => b && !before[i][1])
      .map(([k]) => t(k))
      .join(" · ") || (won ? t("day") : "");
  save();
  play(false);
  fx("dead");
  state = "end";
  ui();
}
function note(s) {
  message = s;
  until = g.tick + 145;
}
function act(k) {
  unlock();
  mix();
  switch (k) {
    case "play":
    case "retry":
      g = create();
      burst = 0;
      acc = 0;
      note(t("w0"));
      fx("start");
    case "resume":
      state = "run";
      play(true, g.world);
      break;
    case "pause":
      state = "pause";
      play(false);
      break;
    case "home":
      g = create();
      state = "home";
      play(true, -1);
      break;
    case "settings":
      returnTo = state;
      state = k;
      break;
    case "ach":
      daily();
      state = k;
      break;
    case "back":
      state = returnTo;
      break;
    case "sound":
      p.mute = !p.mute;
      mix();
      save();
      break;
    case "lang":
      p.lang = p.lang === "fr" ? "en" : "fr";
      save();
      break;
    case "full":
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => {});
      return;
  }
  if (state !== "run" && state !== "pause") fx("click");
  ui();
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (b) act(b.dataset.k);
});
menu.oninput = (e) => {
  let k = e.target.dataset.id;
  p[k] = k === "reduce" ? e.target.checked : +e.target.value;
  mix();
  save();
};
$("canvas").onpointerdown = (e) => {
  if (state === "run" && e.button === 0) jump(g);
};
onkeydown = (e) => {
  if (e.target.tagName === "BUTTON" && e.code === "Space" && state !== "run")
    return;
  if (e.repeat || e.target.tagName === "INPUT") return;
  if (e.code === "Escape" || e.code === "KeyP") {
    if (state === "run") act("pause");
    else if (state === "pause") act("resume");
    else if (state === "settings") act("back");
    else if (state === "ach") act("home");
  }
  if (["Space", "ArrowUp", "KeyW"].includes(e.code)) {
    e.preventDefault();
    if (state === "run") jump(g);
    else if (["home", "end", "pause"].includes(state))
      act(state === "pause" ? "resume" : "play");
  }
};
function stop() {
  if (state === "run") {
    state = "pause";
    play(false);
    ui();
  }
}
onblur = stop;
document.onvisibilitychange = () => {
  if (document.hidden) stop();
};
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (state === "run" || state === "home") time += dt;
  if (state === "run") {
    acc += dt;
    while (acc >= 1 / 120 && !g.dead) {
      const { flight, gems, world, score } = g;
      step(g);
      acc -= 1 / 120;
      if (g.flight && !flight) fx("jump");
      if (!g.flight && flight && !g.dead) fx("land");
      if (g.gems > gems) {
        burst = 1;
        fx("gem", g.combo);
      }
      if (world !== g.world) {
        play(true, g.world);
        fx("world");
        note(t("w" + g.world));
      }
      if (p.best && score <= p.best && g.score > p.best) {
        fx("record");
        note(t("new"));
      }
    }
    burst = Math.max(0, burst - dt * 2);
    $("#score").textContent = g.score + "　◆ " + g.gems + "　×" + g.combo;
    $("#notice").textContent = g.tick < until ? message : "";
    if (g.dead) finish();
  }
  draw(
    g,
    state === "home" ||
      state === "ach" ||
      (state === "settings" && returnTo === "home"),
    time,
    burst,
  );
  requestAnimationFrame(frame);
}
mix();
ui();
requestAnimationFrame(frame);
