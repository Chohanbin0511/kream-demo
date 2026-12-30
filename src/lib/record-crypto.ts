import { createHmac, randomBytes } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { decryptBytes, encryptBytes } from "./record-cipher";
import { deriveKey } from "./password";
import { sql } from "./db";

const CRYPTO_ID = "family-records";
const LOCAL_KEY_PATH = ".data/encryption.key";

type CryptoCache = {
  masterKey?: Promise<Buffer>;
  encrypted?: Promise<void>;
};

const cache = globalThis as unknown as CryptoCache;

function published(): boolean {
  return (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";
}

async function localKeyMaterial(): Promise<string> {
  try {
    const existing = (await readFile(LOCAL_KEY_PATH, "utf8")).trim();
    if (existing !== "") return existing;
  } catch {
    // Create a local key below when none exists yet.
  }
  await mkdir(".data", { recursive: true });
  const created = randomBytes(32).toString("base64");
  await writeFile(LOCAL_KEY_PATH, created, { mode: 0o600 });
  return created;
}

async function keyMaterial(): Promise<string> {
  const configured = process.env.ADMIN_PASSWORD?.trim() ?? "";
  if (configured !== "") return configured;
  if (published()) {
    throw new Error("ADMIN_PASSWORD is required to read encrypted family records");
  }
  return localKeyMaterial();
}

async function wrapMasterKey(masterKey: Buffer, material: string): Promise<string> {
  const salt = randomBytes(16);
  const wrapKey = await deriveKey(material, salt);
  const packed = encryptBytes(wrapKey, masterKey, "master-key");
  return `v1.${salt.toString("base64url")}.${packed}`;
}

async function unwrapMasterKey(wrapped: string, material: string): Promise<Buffer> {
  const separator = wrapped.indexOf(".", 3);
  if (!wrapped.startsWith("v1.") || separator < 0) {
    throw new Error("wrapped encryption key format is invalid");
  }
  const salt = Buffer.from(wrapped.slice(3, separator), "base64url");
  const packed = wrapped.slice(separator + 1);
  const wrapKey = await deriveKey(material, salt);
  const masterKey = decryptBytes(wrapKey, packed, "master-key");
  if (masterKey.length !== 32) throw new Error("encryption key is invalid");
  return masterKey;
}

async function loadMasterKey(): Promise<Buffer> {
  const material = await keyMaterial();
  const rows = await sql<{ wrapped_key: string }>(
    "select wrapped_key from app_crypto where id = $1",
    [CRYPTO_ID],
  );
  const existing = rows[0]?.wrapped_key ?? "";
  if (existing !== "") return unwrapMasterKey(existing, material);

  const masterKey = randomBytes(32);
  const wrapped = await wrapMasterKey(masterKey, material);
  await sql(
    `insert into app_crypto (id, wrapped_key)
     values ($1, $2)
     on conflict (id) do nothing`,
    [CRYPTO_ID, wrapped],
  );
  const stored = await sql<{ wrapped_key: string }>(
    "select wrapped_key from app_crypto where id = $1",
    [CRYPTO_ID],
  );
  const saved = stored[0]?.wrapped_key ?? "";
  if (saved === "") throw new Error("encryption key was not stored");
  return unwrapMasterKey(saved, material);
}

export async function getMasterKey(): Promise<Buffer> {
  cache.masterKey ??= loadMasterKey().catch((error: unknown) => {
    cache.masterKey = undefined;
    throw error;
  });
  return cache.masterKey;
}

export async function ownerLookupKey(ownerId: string): Promise<string> {
  const key = await getMasterKey();
  return createHmac("sha256", key).update(`owner:${ownerId}`).digest("hex");
}

export async function encryptRecord(aad: string, value: unknown): Promise<string> {
  const key = await getMasterKey();
  return encryptBytes(key, Buffer.from(JSON.stringify(value), "utf8"), aad);
}

export async function decryptRecord<T>(aad: string, secret: string): Promise<T> {
  const key = await getMasterKey();
  return JSON.parse(decryptBytes(key, secret, aad).toString("utf8")) as T;
}

function looksLikeLookupKey(value: string): boolean {
  return /^[0-9a-f]{64}$/.test(value);
}

async function encryptExistingRecords(): Promise<void> {
  await getMasterKey();

  const members = await sql<{
    id: string;
    owner_sub: string;
    name: string;
    kind: string;
    birth_year: number;
    birth_month: number;
    birth_day: number;
    calendar_type: string;
    is_leap_month: boolean;
    secret: string | null;
  }>(
    `select id, owner_sub, name, kind, birth_year, birth_month, birth_day, calendar_type, is_leap_month, secret
     from family_members`,
  );

  for (const row of members) {
    const ownerKey = looksLikeLookupKey(row.owner_sub)
      ? row.owner_sub
      : await ownerLookupKey(row.owner_sub);
    if (row.secret) {
      if (row.owner_sub !== ownerKey) {
        await sql("update family_members set owner_sub = $2 where id = $1", [row.id, ownerKey]);
      }
      continue;
    }
    const secret = await encryptRecord(`member:${row.id}`, {
      name: row.name,
      kind: row.kind,
      birthYear: Number(row.birth_year),
      birthMonth: Number(row.birth_month),
      birthDay: Number(row.birth_day),
      calendarType: row.calendar_type,
      isLeapMonth: Boolean(row.is_leap_month),
    });
    await sql(
      `update family_members
       set owner_sub = $2, secret = $3, name = '', kind = 'encrypted',
           birth_year = 0, birth_month = 0, birth_day = 0,
           calendar_type = 'encrypted', is_leap_month = false
       where id = $1 and secret is null`,
      [row.id, ownerKey, secret],
    );
  }

  const events = await sql<{
    id: string;
    owner_sub: string;
    title: string;
    event_year: number | null;
    event_month: number;
    event_day: number;
    calendar_type: string;
    is_leap_month: boolean;
    secret: string | null;
  }>(
    `select id, owner_sub, title, event_year, event_month, event_day, calendar_type, is_leap_month, secret
     from family_events`,
  );

  for (const row of events) {
    const ownerKey = looksLikeLookupKey(row.owner_sub)
      ? row.owner_sub
      : await ownerLookupKey(row.owner_sub);
    if (row.secret) {
      if (row.owner_sub !== ownerKey) {
        await sql("update family_events set owner_sub = $2 where id = $1", [row.id, ownerKey]);
      }
      continue;
    }
    const secret = await encryptRecord(`event:${row.id}`, {
      title: row.title,
      eventYear: row.event_year === null ? null : Number(row.event_year),
      eventMonth: Number(row.event_month),
      eventDay: Number(row.event_day),
      calendarType: row.calendar_type,
      isLeapMonth: Boolean(row.is_leap_month),
    });
    await sql(
      `update family_events
       set owner_sub = $2, secret = $3, title = '', event_year = null,
           event_month = 0, event_day = 0, calendar_type = 'encrypted', is_leap_month = false
       where id = $1 and secret is null`,
      [row.id, ownerKey, secret],
    );
  }
}

export async function ensureEncryptedRecords(): Promise<void> {
  cache.encrypted ??= encryptExistingRecords().catch((error: unknown) => {
    cache.encrypted = undefined;
    throw error;
  });
  await cache.encrypted;
}
