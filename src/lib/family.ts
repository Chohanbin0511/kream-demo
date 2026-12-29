export const DEFAULT_OWNER = "chb0511";
export const FAMILY_STAGE = "production";

export function normalizeCalendarId(value: string): string | null {
  const id = value.trim().toLowerCase();
  return /^[a-z0-9_]{3,32}$/.test(id) ? id : null;
}
