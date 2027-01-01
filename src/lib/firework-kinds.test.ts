import assert from "node:assert/strict";
import test from "node:test";
import {
  FIREWORK_CHOICES,
  parseFireworkChoice,
  planBurst,
  resolveFireworkKind,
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

test("every firework kind bursts as elongated streaks", () => {
  for (const kind of ["chrysanthemum", "willow", "ring", "palm", "double"] as const) {
    const plan = planBurst(kind, 120, 80, "#ffbf1f", () => 0.4);
    assert.ok(plan.particles.length > 0);
    assert.equal(
      plan.particles.every((particle) => particle.streak >= 3 && particle.size > 0),
      true,
    );
  }
});

test("firework kinds keep distinct burst shapes", () => {
  const random = () => 0.3;
  const chrysanthemum = planBurst("chrysanthemum", 0, 0, "#fff", random);
  const palm = planBurst("palm", 0, 0, "#fff", random);
  const ring = planBurst("ring", 0, 0, "#fff", random);
  const willow = planBurst("willow", 0, 0, "#fff", random);
  const doubled = planBurst("double", 0, 0, "#fff", random);
  assert.ok(palm.particles.length < chrysanthemum.particles.length);
  assert.ok(willow.particles[0]!.streak > chrysanthemum.particles[0]!.streak);
  const ringSpeeds = ring.particles.map((particle) => Math.hypot(particle.vx, particle.vy));
  const outer = ringSpeeds.filter((speed) => speed > 3);
  assert.ok(outer.length > 10);
  assert.ok(Math.max(...outer) - Math.min(...outer) < 0.01);
  assert.equal(doubled.followUps.length, 4);
  assert.ok(chrysanthemum.particles.length <= 56);
});
