const defaults = {
  best: 0,
  runs: 0,
  total: 0,
  combo: 0,
  meters: 0,
  lang: navigator.language.startsWith("fr") ? "fr" : "en",
  music: 0.6,
  sfx: 0.8,
  volume: 0.8,
  mute: false,
  reduce: matchMedia("(prefers-reduced-motion: reduce)").matches,
  day: "",
  daily: 0,
};
export const p = { ...defaults };
export function save() {
  try {
    localStorage.setItem("luma1", JSON.stringify(p));
  } catch {}
}
try {
  const data = JSON.parse(localStorage.getItem("luma1"));
  for (const [k, v] of Object.entries(defaults)) {
    const a = data?.[k];
    if (
      typeof a === typeof v &&
      (typeof a != "number" ||
        (Number.isFinite(a) &&
          a >= 0 &&
          a <=
            (["music", "sfx", "volume"].includes(k)
              ? 1
              : Number.MAX_SAFE_INTEGER)))
    )
      p[k] = a;
  }
  if (!["fr", "en"].includes(p.lang)) p.lang = defaults.lang;
} catch {}
export function daily() {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== p.day) {
    p.day = d;
    p.daily = 0;
  }
  return 5 + (Number(d.slice(-2)) % 8);
}
p.top = [];
try {
  p.top = JSON.parse(localStorage.luma1)
    .top.filter((a) => Number.isSafeInteger(a) && a >= 0)
    .slice(0, 5);
} catch {}
