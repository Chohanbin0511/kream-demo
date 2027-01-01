import assert from "node:assert/strict";
import test from "node:test";
import {
  FIREWORK_CHOICES,
  parseFireworkChoice,
  resolveFireworkKind,
  shellColorsForKind,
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
  assert.deepEqual(shellColorsForKind("willow", () => 0.9), ["#FFD36A", "#FFC233", "#FFF4CC"]);
  assert.deepEqual(shellColorsForKind("palm", () => 0.1), ["#FFD36A", "#FFC233", "#FFF4CC"]);
  assert.deepEqual(shellColorsForKind("chrysanthemum", () => 0), ["#FF4B2B", "#FFD2C4"]);
  assert.deepEqual(shellColorsForKind("ring", () => 0.99), ["#F4F7FF", "#FFFFFF"]);
  assert.equal(shellColorsForKind("double", () => 0.4).length, 2);
});
