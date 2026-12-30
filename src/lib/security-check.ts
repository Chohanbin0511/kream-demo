import { randomBytes } from "node:crypto";
import { decryptBytes, encryptBytes } from "./record-cipher";
import { ensureEncryptedMessages } from "./messages";
import { ensureEncryptedRecords } from "./record-crypto";
import { sql } from "./db";

export type SecurityCheck = {
  id: string;
  title: string;
  detail: string;
  passed: boolean;
};

function allMatch<T>(rows: T[], predicate: (row: T) => boolean): boolean {
  return rows.every(predicate);
}

export async function runSecurityChecks(): Promise<SecurityCheck[]> {
  await ensureEncryptedRecords();
  await ensureEncryptedMessages();

  const members = await sql<{
    name: string;
    birth_year: number;
    birth_month: number;
    birth_day: number;
    secret: string | null;
    owner_sub: string;
  }>("select name, birth_year, birth_month, birth_day, secret, owner_sub from family_members");
  const events = await sql<{
    title: string;
    event_month: number;
    event_day: number;
    secret: string | null;
    owner_sub: string;
  }>("select title, event_month, event_day, secret, owner_sub from family_events");
  const accounts = await sql<{ password_hash: string | null }>(
    "select password_hash from calendar_accounts",
  );
  const cryptoRows = await sql<{ wrapped_key: string }>("select wrapped_key from app_crypto");
  const sessions = await sql<{ token_hash: string }>("select token_hash from auth_sessions");
  const paperMessages = await sql<{
    sender: string;
    content: string;
    relationship: string;
    font: string;
    color: string;
    avatar: string;
    secret: string | null;
  }>("select sender, content, relationship, font, color, avatar, secret from messages");

  const sample = "보안점검-샘플";
  const sampleKey = randomBytes(32);
  const packed = encryptBytes(sampleKey, Buffer.from(sample, "utf8"), "security-check");
  const roundTrip = decryptBytes(sampleKey, packed, "security-check").toString("utf8") === sample;
  let wrongKeyRejected = false;
  try {
    decryptBytes(randomBytes(32), packed, "security-check");
  } catch {
    wrongKeyRejected = true;
  }

  const recordsEncrypted =
    allMatch(members, (row) => typeof row.secret === "string" && row.secret.startsWith("v1.")) &&
    allMatch(events, (row) => typeof row.secret === "string" && row.secret.startsWith("v1."));
  const plaintextCleared =
    allMatch(
      members,
      (row) =>
        row.name === "" &&
        Number(row.birth_year) === 0 &&
        Number(row.birth_month) === 0 &&
        Number(row.birth_day) === 0,
    ) &&
    allMatch(events, (row) => row.title === "" && Number(row.event_month) === 0 && Number(row.event_day) === 0);
  const ownerKeysHashed =
    allMatch(members, (row) => /^[0-9a-f]{64}$/.test(row.owner_sub)) &&
    allMatch(events, (row) => /^[0-9a-f]{64}$/.test(row.owner_sub));
  const passwordsHashed =
    accounts.length > 0 &&
    allMatch(accounts, (row) => typeof row.password_hash === "string" && row.password_hash.startsWith("scrypt$"));
  const wrappedKey = cryptoRows[0]?.wrapped_key ?? "";
  const keyWrapped = wrappedKey.startsWith("v1.") && wrappedKey.length > 40;
  const sessionsHashed =
    sessions.length === 0 || allMatch(sessions, (row) => /^[0-9a-f]{64}$/.test(row.token_hash));
  const paperEncrypted = allMatch(
    paperMessages,
    (row) => typeof row.secret === "string" && row.secret.startsWith("v1."),
  );
  const paperPlaintextCleared = allMatch(
    paperMessages,
    (row) =>
      row.sender === "" &&
      row.content === "" &&
      row.relationship === "encrypted" &&
      row.font === "encrypted" &&
      row.color === "encrypted" &&
      row.avatar === "encrypted",
  );

  return [
    {
      id: "cipher",
      title: "암호화 동작 확인",
      detail: "AES-256-GCM으로 잠그고, 다른 키로는 풀리지 않는지 확인합니다.",
      passed: roundTrip && wrongKeyRejected && !packed.includes(sample),
    },
    {
      id: "records",
      title: "가족 기록 암호화",
      detail: "이름과 날짜가 암호문으로 저장되어 있는지 확인합니다.",
      passed: recordsEncrypted,
    },
    {
      id: "plaintext",
      title: "평문 칸 비움",
      detail: "데이터베이스의 이름·날짜 칸에 원래 값이 남아 있지 않은지 확인합니다.",
      passed: plaintextCleared,
    },
    {
      id: "owner",
      title: "기록 주인 표시 숨김",
      detail: "가족 기록 표에 아이디가 그대로 보이지 않는지 확인합니다.",
      passed: ownerKeysHashed,
    },
    {
      id: "password",
      title: "비밀번호 해시 저장",
      detail: "비밀번호가 평문이 아니라 scrypt 해시로 저장되는지 확인합니다.",
      passed: passwordsHashed,
    },
    {
      id: "key",
      title: "암호화 키 분리",
      detail: "데이터베이스에는 잠긴 키만 있고, 원래 키는 들어 있지 않은지 확인합니다.",
      passed: keyWrapped,
    },
    {
      id: "session",
      title: "로그인 기록 보호",
      detail: "로그인 토큰이 해시로만 저장되는지 확인합니다.",
      passed: sessionsHashed,
    },
    {
      id: "paper",
      title: "롤링페이퍼 암호화",
      detail: "이름과 메시지 내용이 암호문으로 저장되어 있는지 확인합니다.",
      passed: paperEncrypted,
    },
    {
      id: "paper-plaintext",
      title: "롤링페이퍼 평문 칸 비움",
      detail: "데이터베이스의 이름·내용 칸에 원래 값이 남아 있지 않은지 확인합니다.",
      passed: paperPlaintextCleared,
    },
  ];
}
