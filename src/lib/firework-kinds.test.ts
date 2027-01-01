import assert from "node:assert/strict";
import test from "node:test";
import {
  FIREWORK_CHOICES,
  parseFireworkChoice,
  resolveFireworkKind,
  burstPoint,
  shellBurst,
  shellColorsForKind,
  shellRadius,
  shellTypeForKind,
} from "./firework-kinds.ts";

test("unknown firework choice falls back to random", () => {
  assert.equal(parseFireworkChoice("국화"), "random");
  assert.equal(parseFireworkChoice("willow"), "willow");
});

test("random choice resolves to a real firework kind", () => {
  assert.equal(resolveFireworkKind("random", () => 0), "chrysanthemum");
  assert.equal(resolveFireworkKind("palm", () => 0.9), "palm");
  assert.equal(FIREWORK_CHOICES.includes("double"), true);
});

test("each Korean firework kind maps to a festival shell", () => {
  assert.equal(shellTypeForKind("chrysanthemum"), "imperial_chrysanthemum");
  assert.equal(shellTypeForKind("willow"), "weeping_willow");
  assert.equal(shellTypeForKind("ring"), "diamond_ring");
  assert.equal(shellTypeForKind("palm"), "royal_palm");
  assert.equal(shellTypeForKind("double"), "imperial_chrysanthemum");
});

test("willow and palm stay gold while other shells pick a festival color", () => {
  assert.deepEqual(shellColorsForKind("willow", () => 0.9), ["#F0C14A", "#E0A83A", "#FFF1C4"]);
  assert.deepEqual(shellColorsForKind("palm", () => 0.1), ["#F0C14A", "#E0A83A", "#FFF1C4"]);
  assert.deepEqual(shellColorsForKind("chrysanthemum", () => 0), ["#E24B32", "#FFD8CC"]);
  assert.deepEqual(shellColorsForKind("ring", () => 0.99), ["#3F9A86", "#D7F3EA"]);
  assert.equal(shellColorsForKind("double", () => 0.4).length, 2);
});

test("willow and palm keep the shell's natural spread", () => {
  assert.equal(shellRadius("willow", 1280, 800), 0);
  assert.equal(shellRadius("palm", 390, 844), 0);
  assert.equal(shellBurst("willow", 1280, 800, false).radius, undefined);
  assert.equal(shellBurst("palm", 1280, 800, false).radius, undefined);
  assert.equal(shellBurst("chrysanthemum", 1280, 800, false).reachTime, 640);
  assert.equal(shellRadius("chrysanthemum", 1280, 800) >= 180, true);
  assert.equal(shellRadius("chrysanthemum", 1280, 800) <= 210, true);
  assert.equal(shellBurst("palm", 1280, 800, true).density, 0.55);
  assert.equal(shellBurst("willow", 1280, 800, true).lifeScale < shellBurst("willow", 1280, 800, false).lifeScale, true);
});

test("willow and palm burst high enough for the curtain to hang in the sky", () => {
  const willow = burstPoint("willow", 640, 40, 1280, 800);
  const palm = burstPoint("palm", 20, 20, 1280, 800);
  const chrysanthemum = burstPoint("chrysanthemum", 640, 220, 1280, 800);
  assert.equal(willow.y >= 160, true);
  assert.equal(willow.y <= 240, true);
  assert.equal(palm.x, 56);
  assert.equal(palm.y, 120);
  assert.equal(chrysanthemum.y, 220);
});

test("landscape bursts stay in the short sky", () => {
  const willow = burstPoint("willow", 420, 20, 844, 390);
  const palm = burstPoint("palm", 420, 20, 844, 390);
  const chrysanthemum = burstPoint("chrysanthemum", 420, 300, 844, 390);
  assert.equal(willow.y >= 70, true);
  assert.equal(willow.y <= 110, true);
  assert.equal(palm.y >= 62, true);
  assert.equal(palm.y <= 86, true);
  assert.equal(chrysanthemum.y <= 110, true);
  assert.equal(shellRadius("chrysanthemum", 844, 390) <= 90, true);
  assert.equal(shellRadius("chrysanthemum", 1280, 800) >= 180, true);
  assert.equal(shellBurst("palm", 844, 390, false).lifeScale < shellBurst("palm", 1280, 800, false).lifeScale, true);
});
