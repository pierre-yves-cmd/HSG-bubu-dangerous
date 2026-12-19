import { create, jump, step } from "../src/game.js";
import assert from "node:assert/strict";
const g = create();
jump(g);
for (let i = 0; i < 90; i++) step(g);
jump(g);
for (let i = 0; i < 7; i++) step(g);
assert.equal(g.flight, 95);
let seed = 1234567;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function run(policy, err = 0, limit = 4800 * 7) {
  const g = create();
  let target = 0,
    trigger = 0;
  while (!g.dead && g.x < limit) {
    if (policy === "random") {
      if (rand() < 0.025) jump(g);
    } else if (policy !== "passive") {
      if (target <= g.x) {
        const trap = g.objects.find(
          (o) => o.center > g.x && o.type !== "ceiling" && o.type !== "gem",
        );
        target = trap.center;
        trigger =
          target -
          0.4 * g.speed +
          (policy === "fixed" ? err : (rand() * 2 - 1) * err);
      }
      if (g.x >= trigger) {
        jump(g);
        trigger = Infinity;
      }
    }
    step(g);
  }
  if (g.dead) {
    const score = g.score;
    step(g);
    assert.equal(g.score, score);
  }
  return g;
}
for (const e of [-10, 0, 10]) {
  const result = run("fixed", e, 4800 * 12);
  console.log(e, result.x, result.dead, result.score, result.gems);
  assert(!result.dead);
  if (!e) assert.equal(result.gems, 38 * 4);
}
for (const [policy, err] of [
  ["passive", 0],
  ["random", 0],
  ["novice", 85],
  ["expert", 29],
]) {
  const runs = Array.from({ length: 500 }, () => run(policy, err));
  const scores = runs.map((g) => g.score).sort((a, b) => a - b);
  console.log(
    policy,
    "score p10/50/90",
    scores[50],
    scores[250],
    scores[450],
    "mean seconds",
    (runs.reduce((sum, g) => sum + g.tick, 0) / 60000).toFixed(2),
  );
}
// Confirm timing tolerance on mixed early/late inputs, including speed transitions.
for (let i = 0; i < 8; i++)
  assert.equal(run("mixed", 10, 4800 * 12).dead, false);
const reference = run("fixed", 0, 4800 * 12);
assert.equal(reference.maxCombo, 5);
assert.equal(reference.bonus, 25 * (1 + 2 + 3 + 4 + 148 * 5));
assert.equal(reference.score, 24510);
assert.deepEqual(reference, run("fixed", 0, 4800 * 12));
assert.equal(run("passive").dead, "spike");
