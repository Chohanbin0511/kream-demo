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
  { id: "cream", label: "화이트", bg: "#ffffff", ink: "#1d1d1f" },
  { id: "peach", label: "샌드", bg: "#f4efe8", ink: "#3a3128" },
  { id: "mint", label: "민트", bg: "#e7f4ee", ink: "#1d3d32" },
  { id: "sky", label: "블루", bg: "#e8f1fc", ink: "#16324f" },
  { id: "lilac", label: "그레이", bg: "#eeeef2", ink: "#2c2c31" },
] as const;

export const SUGGESTED_LINES = [
  "요즘 잘 지내지? 생각나서 남겨.",
  "항상 응원할게. 무리하지 마.",
  "같이 있어서 든든했어.",
  "생일 축하해. 맛있는 거 많이 먹어.",
  "힘들면 연락해. 내가 들을게.",
  "너랑 있으면 그냥 편해.",
  "올해도 건강하고, 하고 싶은 거 해.",
  "다음에 만나면 밥 먹자.",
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
      return "bg-[#e8f1fc] text-[#16324f]";
    case "지인":
      return "bg-[#f4efe8] text-[#3a3128]";
    case "동료":
      return "bg-[#eeeef2] text-[#2c2c31]";
    case "가족":
      return "bg-[#e7f4ee] text-[#1d3d32]";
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
