export const FIREWORK_CHOICES = ["random", "chrysanthemum", "willow", "ring", "palm", "double"] as const;

export type FireworkChoice = (typeof FIREWORK_CHOICES)[number];
export type FireworkKind = Exclude<FireworkChoice, "random">;

export const FIREWORK_LABELS: Record<FireworkChoice, string> = {
  random: "무작위",
  chrysanthemum: "국화",
  willow: "버들",
  ring: "고리",
  palm: "야자",
  double: "이중",
};

export const FIREWORK_STORAGE_KEY = "newyear-firework-kind";

const FIREWORK_KINDS: FireworkKind[] = ["chrysanthemum", "willow", "ring", "palm", "double"];

export type BurstSeed = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
  gravity: number;
  drag: number;
  decay: number;
  streak: number;
};

export type BurstFollowUp = {
  delay: number;
  x: number;
  y: number;
  kind: FireworkKind;
  scale: number;
};

export type BurstPlan = {
  particles: BurstSeed[];
  followUps: BurstFollowUp[];
};

export function parseFireworkChoice(value: string): FireworkChoice {
  return FIREWORK_CHOICES.find((choice) => choice === value) ?? "random";
}

export function resolveFireworkKind(choice: FireworkChoice, random: () => number): FireworkKind {
  if (choice !== "random") return choice;
  const index = Math.min(FIREWORK_KINDS.length - 1, Math.floor(random() * FIREWORK_KINDS.length));
  return FIREWORK_KINDS[index] ?? "chrysanthemum";
}

function spark(
  x: number,
  y: number,
  angle: number,
  speed: number,
  color: string,
  size: number,
  streak: number,
  gravity: number,
  drag: number,
  decay: number,
): BurstSeed {
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 1,
    color,
    size,
    gravity,
    drag,
    decay,
    streak,
  };
}

export function planBurst(
  kind: FireworkKind,
  x: number,
  y: number,
  color: string,
  random: () => number,
  scale = 1,
): BurstPlan {
  switch (kind) {
    case "chrysanthemum": {
      const count = Math.max(16, Math.round(52 * scale));
      const particles = Array.from({ length: count }, (_, index) => {
        const angle = (Math.PI * 2 * index) / count + random() * 0.1;
        const speed = (2.4 + random() * 2.4) * scale;
        return spark(x, y, angle, speed, color, 1.95 * scale, 7.2, 0.028, 0.984, 0.016);
      });
      return { particles, followUps: [] };
    }
    case "willow": {
      const count = Math.max(12, Math.round(34 * scale));
      const particles = Array.from({ length: count }, (_, index) => {
        const angle = (Math.PI * 2 * index) / count + random() * 0.16;
        const speed = (1.9 + random() * 1.6) * scale;
        return spark(x, y, angle, speed, color, 1.7 * scale, 12, 0.038, 0.99, 0.01);
      });
      return { particles, followUps: [] };
    }
    case "ring": {
      const particles: BurstSeed[] = [];
      const rings = [
        { count: Math.max(14, Math.round(32 * scale)), speed: 3.6 * scale },
        { count: Math.max(10, Math.round(18 * scale)), speed: 2 * scale },
      ];
      for (const ring of rings) {
        for (let index = 0; index < ring.count; index += 1) {
          const angle = (Math.PI * 2 * index) / ring.count;
          particles.push(spark(x, y, angle, ring.speed, color, 1.8 * scale, 4.8, 0.012, 0.988, 0.017));
        }
      }
      return { particles, followUps: [] };
    }
    case "palm": {
      const count = Math.max(6, Math.round(10 * scale));
      const particles = Array.from({ length: count }, (_, index) => {
        const angle = (Math.PI * 2 * index) / count + random() * 0.08;
        const speed = (4.2 + random() * 1.4) * scale;
        return spark(x, y, angle, speed, color, 2.85 * scale, 12, 0.04, 0.982, 0.014);
      });
      return { particles, followUps: [] };
    }
    case "double": {
      const first = planBurst("chrysanthemum", x, y, color, random, scale * 0.78);
      if (scale < 0.7) return first;
      const followUps = Array.from({ length: 4 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 4 + random() * 0.24;
        const distance = 30 + random() * 22;
        return {
          delay: 14 + index * 3,
          x: x + Math.cos(angle) * distance,
          y: y + Math.sin(angle) * distance,
          kind: "chrysanthemum" as const,
          scale: 0.34,
        };
      });
      return { particles: first.particles, followUps };
    }
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
