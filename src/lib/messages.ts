import { sql } from "./db";
import {
  MAX_CONTENT,
  MAX_MESSAGES,
  MAX_SENDER,
  isAvatar,
  isColorId,
  isFontId,
  isReactionEmoji,
  isRelationship,
  type PaperMessage,
  type PaperReaction,
  type ReactionEmoji,
} from "./paper";

type MessageRow = {
  id: string | number;
  sender: string;
  relationship: string;
  content: string;
  font: string;
  color: string;
  avatar: string;
  created_at: Date | string;
};

type ReactionRow = {
  emoji: string;
  count: number;
};

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function mapMessage(row: MessageRow): PaperMessage | null {
  if (
    !isRelationship(row.relationship) ||
    !isFontId(row.font) ||
    !isColorId(row.color) ||
    !isAvatar(row.avatar)
  ) {
    return null;
  }
  return {
    id: Number(row.id),
    sender: row.sender,
    relationship: row.relationship,
    content: row.content,
    font: row.font,
    color: row.color,
    avatar: row.avatar,
    createdAt: toIso(row.created_at),
  };
}

export async function listMessages(): Promise<PaperMessage[]> {
  const rows = await sql<MessageRow>(
    `select id, sender, relationship, content, font, color, avatar, created_at
     from messages
     order by created_at desc
     limit $1`,
    [MAX_MESSAGES],
  );
  return rows.map(mapMessage).filter((message): message is PaperMessage => message !== null);
}

export async function listReactions(): Promise<PaperReaction[]> {
  const rows = await sql<ReactionRow>("select emoji, count from reactions order by emoji");
  return rows
    .filter((row): row is ReactionRow & { emoji: ReactionEmoji } => isReactionEmoji(row.emoji))
    .map((row) => ({ emoji: row.emoji, count: Number(row.count) }));
}

export type NewMessageInput = {
  sender?: unknown;
  relationship?: unknown;
  content?: unknown;
  font?: unknown;
  color?: unknown;
  avatar?: unknown;
  website?: unknown;
};

export async function createMessage(input: NewMessageInput): Promise<PaperMessage> {
  if (typeof input.website === "string" && input.website.trim() !== "") {
    throw new Error("invalid");
  }
  const sender = typeof input.sender === "string" ? input.sender.trim() : "";
  const content = typeof input.content === "string" ? input.content.trim() : "";
  const relationship = typeof input.relationship === "string" ? input.relationship : "";
  const font = typeof input.font === "string" ? input.font : "";
  const color = typeof input.color === "string" ? input.color : "";
  const avatar = typeof input.avatar === "string" ? input.avatar : "";

  if (sender.length < 1 || sender.length > MAX_SENDER) {
    throw new Error("이름을 1자 이상 20자 이하로 적어 주세요.");
  }
  if (content.length < 1 || content.length > MAX_CONTENT) {
    throw new Error("마음을 1자 이상 500자 이하로 적어 주세요.");
  }
  if (!isRelationship(relationship) || !isFontId(font) || !isColorId(color) || !isAvatar(avatar)) {
    throw new Error("선택한 스타일을 다시 확인해 주세요.");
  }

  const countRows = await sql<{ count: string | number }>("select count(*)::int as count from messages");
  if (Number(countRows[0]?.count ?? 0) >= MAX_MESSAGES) {
    throw new Error("롤링페이퍼가 가득 찼어요.");
  }

  const rows = await sql<MessageRow>(
    `insert into messages (sender, relationship, content, font, color, avatar)
     values ($1, $2, $3, $4, $5, $6)
     returning id, sender, relationship, content, font, color, avatar, created_at`,
    [sender, relationship, content, font, color, avatar],
  );
  const created = rows[0] ? mapMessage(rows[0]) : null;
  if (!created) {
    throw new Error("메시지를 저장하지 못했어요.");
  }
  return created;
}

export async function addReaction(emoji: unknown): Promise<PaperReaction[]> {
  if (typeof emoji !== "string" || !isReactionEmoji(emoji)) {
    throw new Error("지원하지 않는 이모지예요.");
  }
  await sql("update reactions set count = count + 1 where emoji = $1", [emoji]);
  return listReactions();
}
