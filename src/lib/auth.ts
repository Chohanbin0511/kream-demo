import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { BOOTSTRAP_PASSWORD_HASH } from "./password-hash";
import { hashPassword, verifyPassword } from "./password";
import { sql } from "./db";

const SESSION_COOKIE = "family_session";
const SESSION_DAYS = 30;
const ATTEMPT_WINDOW_MINUTES = 15;
const ATTEMPT_LIMIT = 8;
const AUTH_ID = "family";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

export function jsonPrivate(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function isSameOriginRequest(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  return request.headers.get("origin") !== null;
}

async function ensurePasswordHash(): Promise<string> {
  const configured = process.env.ADMIN_PASSWORD?.trim() ?? "";
  const rows = await sql<{ password_hash: string }>(
    "select password_hash from app_auth where id = $1",
    [AUTH_ID],
  );
  const current = rows[0]?.password_hash ?? "";

  if (configured !== "") {
    if (current !== "" && (await verifyPassword(configured, current))) return current;
    const nextHash = await hashPassword(configured);
    await sql(
      `insert into app_auth (id, password_hash, updated_at)
       values ($1, $2, now())
       on conflict (id) do update set password_hash = excluded.password_hash, updated_at = now()`,
      [AUTH_ID, nextHash],
    );
    return nextHash;
  }

  if (current !== "") return current;

  await sql(
    `insert into app_auth (id, password_hash)
     values ($1, $2)
     on conflict (id) do nothing`,
    [AUTH_ID, BOOTSTRAP_PASSWORD_HASH],
  );
  const stored = await sql<{ password_hash: string }>(
    "select password_hash from app_auth where id = $1",
    [AUTH_ID],
  );
  return stored[0]?.password_hash ?? BOOTSTRAP_PASSWORD_HASH;
}

async function tooManyAttempts(): Promise<boolean> {
  const rows = await sql<{ count: string | number }>(
    `select count(*)::int as count
     from auth_login_attempts
     where succeeded = false
       and attempted_at > now() - ($1 * interval '1 minute')`,
    [ATTEMPT_WINDOW_MINUTES],
  );
  return Number(rows[0]?.count ?? 0) >= ATTEMPT_LIMIT;
}

async function recordAttempt(succeeded: boolean): Promise<void> {
  await sql(
    "insert into auth_login_attempts (id, succeeded) values ($1, $2)",
    [crypto.randomUUID(), succeeded],
  );
  await sql("delete from auth_login_attempts where attempted_at < now() - interval '1 day'");
}

async function backfillAccountPasswords(): Promise<void> {
  const stored = await ensurePasswordHash();
  await sql(
    `update calendar_accounts
     set password_hash = $1
     where password_hash is null or password_hash = ''`,
    [stored],
  );
}

async function calendarAccountPasswordHash(ownerId: string): Promise<string | null> {
  await backfillAccountPasswords();
  const rows = await sql<{ password_hash: string | null }>(
    "select password_hash from calendar_accounts where id = $1",
    [ownerId],
  );
  if (rows.length === 0) return null;
  return rows[0]?.password_hash ?? "";
}

export async function calendarAccountExists(ownerId: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("select id from calendar_accounts where id = $1", [ownerId]);
  return rows.length > 0;
}

async function startSession(ownerId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql("delete from auth_sessions where expires_at <= now()");
  await sql(
    "insert into auth_sessions (token_hash, owner_id, expires_at) values ($1, $2, $3)",
    [hashToken(token), ownerId, expires.toISOString()],
  );

  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    expires,
  });
}

export async function loginWithPassword(
  calendarId: string,
  password: string,
): Promise<"ok" | "invalid" | "locked" | "bad-id" | "missing"> {
  const ownerId = calendarId;
  if (ownerId === "") return "bad-id";
  if (await tooManyAttempts()) return "locked";

  const stored = await calendarAccountPasswordHash(ownerId);
  if (stored === null) {
    await recordAttempt(false);
    return "missing";
  }

  const matched = password !== "" && stored !== "" && (await verifyPassword(password, stored));
  await recordAttempt(matched);
  if (!matched) return "invalid";
  await startSession(ownerId);
  return "ok";
}

export async function registerCalendarId(
  calendarId: string,
  password: string,
): Promise<"ok" | "locked" | "bad-id" | "bad-password" | "duplicate"> {
  const ownerId = calendarId;
  if (ownerId === "") return "bad-id";
  if (password.trim() === "" || password.length < 4) return "bad-password";
  if (await tooManyAttempts()) return "locked";
  await backfillAccountPasswords();
  if (await calendarAccountExists(ownerId)) {
    await recordAttempt(false);
    return "duplicate";
  }

  const passwordHash = await hashPassword(password);
  const inserted = await sql<{ id: string }>(
    `insert into calendar_accounts (id, password_hash)
     values ($1, $2)
     on conflict (id) do nothing
     returning id`,
    [ownerId, passwordHash],
  );
  if (inserted.length === 0) {
    await recordAttempt(false);
    return "duplicate";
  }
  await recordAttempt(true);
  await startSession(ownerId);
  return "ok";
}

export async function logoutSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value ?? "";
  if (token !== "") {
    await sql("delete from auth_sessions where token_hash = $1", [hashToken(token)]);
  }
  jar.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(),
    path: "/",
    expires: new Date(0),
  });
}

export async function getSessionOwner(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value ?? "";
  if (token === "") return null;
  const rows = await sql<{ owner_id: string | null }>(
    `select owner_id from auth_sessions
     where token_hash = $1 and expires_at > now() and owner_id is not null`,
    [hashToken(token)],
  );
  return rows[0]?.owner_id ?? null;
}

export async function requireSession(): Promise<string | Response> {
  const ownerId = await getSessionOwner();
  if (ownerId) return ownerId;
  return jsonPrivate({ error: "아이디와 비밀번호를 입력한 뒤에 이용할 수 있습니다." }, 401);
}
