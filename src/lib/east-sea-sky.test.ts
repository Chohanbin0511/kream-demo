import assert from "node:assert/strict";
import test from "node:test";
import { createSeaStars, seoulHour, skyAt } from "./east-sea-sky.ts";

test("seoul hour follows Asia/Seoul", () => {
  assert.equal(seoulHour(new Date("2026-12-31T08:30:00Z")), 17.5);
  assert.equal(seoulHour(new Date("2026-12-31T03:00:00Z")), 12);
});

test("east sea sky turns to sunset glow before night", () => {
  assert.equal(skyAt(12).light, "day");
  assert.equal(skyAt(17.4).light, "glow");
  assert.ok(skyAt(17.4).stars < 0.4);
  assert.equal(skyAt(21).light, "night");
  assert.ok(skyAt(21).stars > 0.9);
});

test("sea stars scatter instead of lining up", () => {
  const stars = createSeaStars(96);
  const xs = stars.map((star) => star.x);
  const gaps = xs
    .slice()
    .sort((left, right) => left - right)
    .slice(1)
    .map((value, index) => value - (xs.slice().sort((left, right) => left - right)[index] ?? 0));
  const average = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
  const spread = Math.sqrt(gaps.reduce((sum, gap) => sum + (gap - average) ** 2, 0) / gaps.length);
  assert.equal(new Set(xs.map((value) => value.toFixed(4))).size, stars.length);
  assert.ok(spread > average * 0.45, `star gaps look even: ${spread} vs ${average}`);
  assert.ok(stars.some((star) => star.sparkle));
  assert.ok(stars.some((star) => !star.sparkle));
});
