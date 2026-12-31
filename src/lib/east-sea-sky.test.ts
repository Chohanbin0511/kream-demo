import assert from "node:assert/strict";
import test from "node:test";
import {
  createSeaStars,
  seoulHour,
  shouldSpawnShootingStar,
  skyAtAltitude,
  solarPosition,
  sunOnEastSea,
} from "./east-sea-sky.ts";

test("seoul hour follows Asia/Seoul", () => {
  assert.equal(seoulHour(new Date("2026-12-31T08:30:00Z")), 17.5);
  assert.equal(seoulHour(new Date("2026-12-31T03:00:00Z")), 12);
});

test("seoul sun is up at noon and down at night", () => {
  const noon = solarPosition(new Date("2026-12-31T03:00:00Z"));
  const night = solarPosition(new Date("2026-12-31T12:00:00Z"));
  assert.ok(noon.altitude > 20, `noon altitude ${noon.altitude}`);
  assert.ok(night.altitude < -10, `night altitude ${night.altitude}`);
  assert.equal(skyAtAltitude(noon.altitude).light, "day");
  assert.equal(skyAtAltitude(night.altitude).light, "night");
});

test("sunrise sun sits on the east sea horizon", () => {
  const sunrise = new Date("2026-12-31T22:50:00Z");
  const sun = solarPosition(sunrise);
  const view = sunOnEastSea(sunrise, 1280, 800, 496);
  assert.ok(sun.altitude > -2 && sun.altitude < 6, `sunrise altitude ${sun.altitude}`);
  assert.ok(sun.azimuth > 90 && sun.azimuth < 140, `sunrise azimuth ${sun.azimuth}`);
  assert.equal(view.visible, true);
  assert.ok(Math.abs(view.y - 496) < 40, `sunrise sun y ${view.y}`);
});

test("shooting stars wait for several clicks", () => {
  assert.equal(shouldSpawnShootingStar(1, 0), false);
  assert.equal(shouldSpawnShootingStar(2, 0), false);
  assert.equal(shouldSpawnShootingStar(3, 0.1), true);
  assert.equal(shouldSpawnShootingStar(4, 0.9), false);
});

test("sea stars scatter instead of lining up", () => {
  const stars = createSeaStars(96);
  const sorted = stars.map((star) => star.x).sort((left, right) => left - right);
  const gaps = sorted.slice(1).map((value, index) => value - (sorted[index] ?? 0));
  const average = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
  const spread = Math.sqrt(gaps.reduce((sum, gap) => sum + (gap - average) ** 2, 0) / gaps.length);
  assert.equal(new Set(sorted.map((value) => value.toFixed(4))).size, stars.length);
  assert.ok(spread > average * 0.45, `star gaps look even: ${spread} vs ${average}`);
  assert.ok(stars.some((star) => star.sparkle));
  assert.ok(stars.some((star) => !star.sparkle));
});
