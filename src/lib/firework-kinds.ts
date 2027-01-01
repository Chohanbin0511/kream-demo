export const FIREWORK_CHOICES = ["random", "chrysanthemum", "willow", "ring", "palm", "double"] as const;

export type FireworkChoice = (typeof FIREWORK_CHOICES)[number];
export type FireworkKind = Exclude<FireworkChoice, "random">;
export type FestivalShell =
  | "imperial_chrysanthemum"
  | "weeping_willow"
  | "diamond_ring"
  | "royal_palm";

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

const FESTIVAL_COLORS = [
  ["#E24B32", "#FFD8CC"],
  ["#E39A3A", "#FFE6B8"],
  ["#F0C14A", "#FFF4C8"],
  ["#3E8FBF", "#D7EEF8"],
  ["#E8896A", "#FFE4D6"],
  ["#D4B06A", "#FFF1CC"],
  ["#C45C4A", "#FFE0D4"],
  ["#3F9A86", "#D7F3EA"],
] as const;

const GOLD_COLORS = ["#F0C14A", "#E0A83A", "#FFF1C4"] as const;

export function parseFireworkChoice(value: string): FireworkChoice {
  return FIREWORK_CHOICES.find((choice) => choice === value) ?? "random";
}

export function resolveFireworkKind(choice: FireworkChoice, random: () => number): FireworkKind {
  if (choice !== "random") return choice;
  const index = Math.min(FIREWORK_KINDS.length - 1, Math.floor(random() * FIREWORK_KINDS.length));
  return FIREWORK_KINDS[index] ?? "chrysanthemum";
}

export type ShellBurst = {
  radius?: number;
  reachTime?: number;
  lifeScale: number;
  gravityScale: number;
  density: number;
};

function shortSky(height: number) {
  return height < 560;
}

export function shellRadius(kind: FireworkKind, width: number, height: number): number {
  const short = shortSky(height);
  switch (kind) {
    case "willow":
    case "palm":
      return 0;
    case "ring":
      return Math.round(
        Math.min(short ? 84 : 200, Math.max(short ? 60 : 120, Math.min(width * 0.26, height * 0.22))),
      );
    case "chrysanthemum":
    case "double":
      return Math.round(
        Math.min(short ? 90 : 210, Math.max(short ? 64 : 148, Math.min(width * 0.28, height * 0.26))),
      );
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

export function burstPoint(
  kind: FireworkKind,
  clientX: number,
  clientY: number,
  width: number,
  height: number,
): { x: number; y: number } {
  const short = shortSky(height);
  let minY = short ? 64 : 96;
  let skyFloor = short ? 0.4 : 0.56;
  switch (kind) {
    case "willow":
      minY = short ? Math.max(70, Math.round(height * 0.16)) : Math.max(160, Math.round(height * 0.2));
      skyFloor = short ? 0.28 : 0.3;
      break;
    case "palm":
      minY = short ? Math.max(62, Math.round(height * 0.14)) : Math.max(120, Math.round(height * 0.14));
      skyFloor = short ? 0.22 : 0.15;
      break;
    case "ring":
      minY = short ? Math.max(68, Math.round(height * 0.16)) : Math.max(120, Math.round(height * 0.16));
      skyFloor = short ? 0.28 : 0.32;
      break;
    case "chrysanthemum":
    case "double":
      minY = short ? 68 : 120;
      skyFloor = short ? 0.28 : 0.32;
      break;
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
  const maxY = Math.max(minY, Math.round(height * skyFloor));
  return {
    x: Math.min(Math.max(clientX, 56), Math.max(56, width - 56)),
    y: Math.min(Math.max(clientY, minY), maxY),
  };
}

export function shellBurst(
  kind: FireworkKind,
  width: number,
  height: number,
  crowded: boolean,
): ShellBurst {
  const radius = shellRadius(kind, width, height);
  const density = crowded ? 0.55 : 1;
  const fade = crowded ? 0.84 : 1;
  const short = shortSky(height);
  switch (kind) {
    case "willow":
      return {
        lifeScale: (short ? 0.36 : 0.58) * fade,
        gravityScale: 1.15,
        density: crowded ? 0.55 : 0.92,
      };
    case "palm":
      return { lifeScale: (short ? 0.18 : 0.28) * fade, gravityScale: 0.18, density };
    case "chrysanthemum":
      return { radius, reachTime: 640, lifeScale: 0.48 * fade, gravityScale: 0.16, density };
    case "ring":
      return { radius, reachTime: 420, lifeScale: 0.54 * fade, gravityScale: 0.2, density };
    case "double":
      return { radius, reachTime: 600, lifeScale: 0.48 * fade, gravityScale: 0.16, density };
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

export function shellTypeForKind(kind: FireworkKind): FestivalShell {
  switch (kind) {
    case "chrysanthemum":
      return "imperial_chrysanthemum";
    case "willow":
      return "weeping_willow";
    case "ring":
      return "diamond_ring";
    case "palm":
      return "royal_palm";
    case "double":
      return "imperial_chrysanthemum";
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

export function shellColorsForKind(kind: FireworkKind, random: () => number): string[] {
  switch (kind) {
    case "willow":
    case "palm":
      return [...GOLD_COLORS];
    case "chrysanthemum":
    case "ring":
    case "double": {
      const index = Math.min(FESTIVAL_COLORS.length - 1, Math.floor(random() * FESTIVAL_COLORS.length));
      return [...(FESTIVAL_COLORS[index] ?? FESTIVAL_COLORS[0])];
    }
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
