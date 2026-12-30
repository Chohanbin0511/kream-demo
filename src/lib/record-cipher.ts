import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function pack(parts: Buffer[]): string {
  return `v1.${parts.map((part) => part.toString("base64url")).join(".")}`;
}

function unpack(value: string): Buffer[] {
  const parts = value.split(".");
  if (parts[0] !== "v1" || parts.length !== 4) {
    throw new Error("encrypted record format is invalid");
  }
  return parts.slice(1).map((part) => Buffer.from(part, "base64url"));
}

export function encryptBytes(key: Buffer, plaintext: Buffer, aad: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  cipher.setAAD(Buffer.from(aad, "utf8"));
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return pack([iv, cipher.getAuthTag(), encrypted]);
}

export function decryptBytes(key: Buffer, packed: string, aad: string): Buffer {
  const [iv, tag, encrypted] = unpack(packed);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAAD(Buffer.from(aad, "utf8"));
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}
