import { sql } from "./db";
import {
  decryptRecord,
  encryptRecord,
  ensureEncryptedRecords,
} from "./record-crypto";
import {
  MAX_CONTENT,
  MAX_MESSAGES,
  MAX_SENDER,
  REACTION_EMOJIS,
  isAvatar,
  isColorId,
  isFontId,
  isReactionEmoji,
  isRelationship,
  type Avatar,
  type ColorId,
  type FontId,
  type PaperMessage,
  type PaperReaction,
  type ReactionEmoji,
  type Relationship,
} from "./paper";

type MessageSecret = {
  sender: string;
  relationship: Relationship;
  content: string;
  font: FontId;
  color: ColorId;
  avatar: Avatar;
};

type MessageRow = {
  id: string | number;
  sender: string;
  relationship: string;
  content: string;
  font: string;
  color: string;
  avatar: string;
  secret: string | null;
  created_at: Date | string;
};

type ReactionRow = {
  emoji: string;
  count: number;
};

const paperCache = globalThis as unknown as { encryptedPaper?: Promise<void> };

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function messageAad(id: string | number): string {
  return `message:${id}`;
}

function parseSecret(value: MessageSecret): MessageSecret | null {
  if (
    typeof value.sender !== "string" ||
    typeof value.content !== "string" ||
    !isRelationship(value.relationship) ||
    !isFontId(value.font) ||
    !isColorId(value.color) ||
    !isAvatar(value.avatar)
  ) {
    return null;
  }
  return value;
}

async function mapMessage(row: MessageRow): Promise<PaperMessage | null> {
  if (!row.secret) return null;
  const secret = parseSecret(await decryptRecord<MessageSecret>(messageAad(row.id), row.secret));
  if (!secret) return null;
  return {
    id: Number(row.id),
    sender: secret.sender,
    relationship: secret.relationship,
    content: secret.content,
    font: secret.font,
    color: secret.color,
    avatar: secret.avatar,
    createdAt: toIso(row.created_at),
  };
}

async function encryptExistingMessages(): Promise<void> {
  await ensureEncryptedRecords();
  const rows = await sql<MessageRow>(
    `select id, sender, relationship, content, font, color, avatar, secret, created_at
     from messages`,
  );

  for (const row of rows) {
    if (row.secret) {
      if (row.sender !== "" || row.content !== "") {
        await sql(
          `update messages
           set sender = '', relationship = 'encrypted', content = '',
               font = 'encrypted', color = 'encrypted', avatar = 'encrypted'
           where id = $1`,
          [row.id],
        );
      }
      continue;
    }

    if (
      !isRelationship(row.relationship) ||
      !isFontId(row.font) ||
      !isColorId(row.color) ||
      !isAvatar(row.avatar)
    ) {
      continue;
    }

    const secret = await encryptRecord(messageAad(row.id), {
      sender: row.sender,
      relationship: row.relationship,
      content: row.content,
      font: row.font,
      color: row.color,
      avatar: row.avatar,
    });
    await sql(
      `update messages
       set secret = $2, sender = '', relationship = 'encrypted', content = '',
           font = 'encrypted', color = 'encrypted', avatar = 'encrypted'
       where id = $1 and secret is null`,
      [row.id, secret],
    );
  }
}

export async function ensureEncryptedMessages(): Promise<void> {
  paperCache.encryptedPaper ??= encryptExistingMessages().catch((error: unknown) => {
    paperCache.encryptedPaper = undefined;
    throw error;
  });
  await paperCache.encryptedPaper;
}

async function ensureOwnerReactions(ownerId: string): Promise<void> {
  for (const emoji of REACTION_EMOJIS) {
    await sql(
      `insert into paper_reactions (owner_id, emoji, count)
       values ($1, $2, 0)
       on conflict (owner_id, emoji) do nothing`,
      [ownerId, emoji],
    );
  }
}

export async function paperAccountExists(ownerId: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("select id from calendar_accounts where id = $1", [ownerId]);
  return rows.length > 0;
}

export async function listMessages(ownerId: string): Promise<PaperMessage[]> {
  await ensureEncryptedMessages();
  const rows = await sql<MessageRow>(
    `select id, sender, relationship, content, font, color, avatar, secret, created_at
     from messages
     where owner_id = $1
     order by created_at desc
     limit $2`,
    [ownerId, MAX_MESSAGES],
  );
  const messages = await Promise.all(rows.map(mapMessage));
  return messages.filter((message): message is PaperMessage => message !== null);
}

export async function listReactions(ownerId: string): Promise<PaperReaction[]> {
  await ensureOwnerReactions(ownerId);
  const rows = await sql<ReactionRow>(
    "select emoji, count from paper_reactions where owner_id = $1 order by emoji",
    [ownerId],
  );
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

export async function createMessage(ownerId: string, input: NewMessageInput): Promise<PaperMessage> {
  if (!(await paperAccountExists(ownerId))) {
    throw new Error("이 롤링페이퍼를 찾을 수 없어요.");
  }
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
    throw new Error("내용을 1자 이상 500자 이하로 적어 주세요.");
  }
  if (!isRelationship(relationship) || !isFontId(font) || !isColorId(color) || !isAvatar(avatar)) {
    throw new Error("선택한 스타일을 다시 확인해 주세요.");
  }

  await ensureEncryptedMessages();
  const countRows = await sql<{ count: string | number }>(
    "select count(*)::int as count from messages where owner_id = $1",
    [ownerId],
  );
  if (Number(countRows[0]?.count ?? 0) >= MAX_MESSAGES) {
    throw new Error("롤링페이퍼가 가득 찼어요.");
  }

  const inserted = await sql<{ id: string | number; created_at: Date | string }>(
    `insert into messages (owner_id, sender, relationship, content, font, color, avatar)
     values ($1, '', 'encrypted', '', 'encrypted', 'encrypted', 'encrypted')
     returning id, created_at`,
    [ownerId],
  );
  const createdRow = inserted[0];
  if (!createdRow) {
    throw new Error("메시지를 저장하지 못했어요.");
  }

  const secret = await encryptRecord(messageAad(createdRow.id), {
    sender,
    relationship,
    content,
    font,
    color,
    avatar,
  });
  const rows = await sql<MessageRow>(
    `update messages
     set secret = $2
     where id = $1
     returning id, sender, relationship, content, font, color, avatar, secret, created_at`,
    [createdRow.id, secret],
  );
  const created = rows[0] ? await mapMessage(rows[0]) : null;
  if (!created) {
    throw new Error("메시지를 저장하지 못했어요.");
  }
  return created;
}

export function isMessageId(value: string): boolean {
  return /^[1-9]\d*$/.test(value);
}

export async function deleteMessage(ownerId: string, id: string): Promise<boolean> {
  if (!isMessageId(id)) return false;
  const rows = await sql<{ id: string | number }>(
    "delete from messages where id = $1 and owner_id = $2 returning id",
    [id, ownerId],
  );
  return rows.length > 0;
}

export async function addReaction(ownerId: string, emoji: unknown): Promise<PaperReaction[]> {
  if (typeof emoji !== "string" || !isReactionEmoji(emoji)) {
    throw new Error("지원하지 않는 이모지예요.");
  }
  await ensureOwnerReactions(ownerId);
  await sql(
    "update paper_reactions set count = count + 1 where owner_id = $1 and emoji = $2",
    [ownerId, emoji],
  );
  return listReactions(ownerId);
}
