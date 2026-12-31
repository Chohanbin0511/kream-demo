import { getHolidayNames } from "@hyunbinseo/holidays-kr";
import type { ContentDate } from "./content";

export function solarDateKey(date: ContentDate): string {
  const month = String(date.month).padStart(2, "0");
  const day = String(date.day).padStart(2, "0");
  return `${date.year}-${month}-${day}`;
}

export async function holidayNamesFor(date: ContentDate): Promise<string[]> {
  try {
    const names = await getHolidayNames(solarDateKey(date));
    return names ? [...names] : [];
  } catch {
    return [];
  }
}
