export const DEFAULT_NEWYEAR_TITLE = "새해 덕담";
export const NEWYEAR_HEADING_MAX = 24;
export const NEWYEAR_HEADING_STORAGE_KEY = "newyear-heading";

export function cleanHeadingPart(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").replace(/\s+/g, " ").trim().slice(0, NEWYEAR_HEADING_MAX);
}

export function greetingTitle(value: string | string[] | undefined): string {
  const title = cleanHeadingPart(value);
  return title === "" ? DEFAULT_NEWYEAR_TITLE : title;
}

export function shareHeading(name: string, title: string): string {
  return name === "" ? title : `${name} ${title}`;
}

export function parseStoredHeading(raw: string): { name: string; title: string } | null {
  if (raw === "") return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as { name?: unknown; title?: unknown };
    if (typeof record.name !== "string" || typeof record.title !== "string") return null;
    return {
      name: cleanHeadingPart(record.name),
      title: greetingTitle(record.title),
    };
  } catch {
    return null;
  }
}
