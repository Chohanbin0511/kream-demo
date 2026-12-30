export const RELATIONSHIPS = ["친구", "지인", "동료", "가족"] as const;
export type Relationship = (typeof RELATIONSHIPS)[number];

export const FONTS = [
  { id: "sans", label: "고딕", family: "var(--font-sans)" },
  { id: "serif", label: "명조", family: "var(--font-serif)" },
  { id: "hand", label: "손글씨", family: "var(--font-hand)" },
  { id: "round", label: "둥근체", family: "var(--font-round)" },
] as const;
export type FontId = (typeof FONTS)[number]["id"];

export const COLORS = [
  { id: "cream", label: "크림", bg: "#fff6e4", ink: "#5c4630" },
  { id: "peach", label: "피치", bg: "#ffe4d6", ink: "#6a3b2a" },
  { id: "mint", label: "민트", bg: "#ddf3ea", ink: "#245445" },
  { id: "sky", label: "하늘", bg: "#dcecff", ink: "#24415f" },
  { id: "lilac", label: "라일락", bg: "#ece4ff", ink: "#43345f" },
] as const;
export type ColorId = (typeof COLORS)[number]["id"];

export const AVATARS = ["😊", "🐻", "🐰", "🐱", "🐶", "🦊", "🐼", "🐥", "🌸", "⭐"] as const;
export type Avatar = (typeof AVATARS)[number];

export const REACTION_EMOJIS = ["❤️", "🎉", "🥹", "😂", "👍"] as const;
export type ReactionEmoji = (typeof REACTION_EMOJIS)[number];

export const MAX_SENDER = 20;
export const MAX_CONTENT = 500;
export const MAX_MESSAGES = 300;

export type PaperMessage = {
  id: number;
  sender: string;
  relationship: Relationship;
  content: string;
  font: FontId;
  color: ColorId;
  avatar: Avatar;
  createdAt: string;
};

export type PaperReaction = {
  emoji: ReactionEmoji;
  count: number;
};

export function isRelationship(value: string): value is Relationship {
  return (RELATIONSHIPS as readonly string[]).includes(value);
}

export function isFontId(value: string): value is FontId {
  return FONTS.some((font) => font.id === value);
}

export function isColorId(value: string): value is ColorId {
  return COLORS.some((color) => color.id === value);
}

export function isAvatar(value: string): value is Avatar {
  return (AVATARS as readonly string[]).includes(value);
}

export function isReactionEmoji(value: string): value is ReactionEmoji {
  return (REACTION_EMOJIS as readonly string[]).includes(value);
}

export function fontFamily(id: FontId): string {
  const match = FONTS.find((font) => font.id === id);
  return match?.family ?? FONTS[0].family;
}

export function colorStyle(id: ColorId): { bg: string; ink: string } {
  const match = COLORS.find((color) => color.id === id);
  return match ?? COLORS[0];
}

export function relationshipTone(relationship: Relationship): string {
  switch (relationship) {
    case "친구":
      return "bg-sky-100 text-sky-800";
    case "지인":
      return "bg-amber-100 text-amber-800";
    case "동료":
      return "bg-violet-100 text-violet-800";
    case "가족":
      return "bg-emerald-100 text-emerald-800";
    default: {
      const exhaustive: never = relationship;
      return exhaustive;
    }
  }
}

export function formatPaperDate(iso: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(iso));
}
