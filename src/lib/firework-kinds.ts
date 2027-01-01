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
  ["#FF4B2B", "#FFD2C4"],
  ["#FF8A1F", "#FFE0B0"],
  ["#FFD24A", "#FFF6C8"],
  ["#3DDC84", "#D8FFE8"],
  ["#4C9BFF", "#DCECFF"],
  ["#FF5AA8", "#FFE0F0"],
  ["#C77DFF", "#F3E2FF"],
  ["#F4F7FF", "#FFFFFF"],
] as const;

const GOLD_COLORS = ["#FFD36A", "#FFC233", "#FFF4CC"] as const;

export function parseFireworkChoice(value: string): FireworkChoice {
  return FIREWORK_CHOICES.find((choice) => choice === value) ?? "random";
}

export function resolveFireworkKind(choice: FireworkChoice, random: () => number): FireworkKind {
  if (choice !== "random") return choice;
  const index = Math.min(FIREWORK_KINDS.length - 1, Math.floor(random() * FIREWORK_KINDS.length));
  return FIREWORK_KINDS[index] ?? "chrysanthemum";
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
