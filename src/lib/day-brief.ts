import {
  activitiesForDay,
  dayNote,
  nightNoteForDate,
  promptForDay,
  weekendPlanForDay,
  type ContentDate,
  type DayMood,
  type FamilyActivity,
} from "./content";
import { holidayNamesFor } from "./holidays";
import { loadSeoulWeather, weatherSourceCredit, type DayWeather } from "./weather";

export type DayBrief = {
  date: ContentDate;
  holidays: string[];
  weather: DayWeather | null;
  weatherText: string | null;
  weatherCredit: { label: string; href: string } | null;
  note: string;
  prompt: string;
  activities: FamilyActivity[];
  mission: FamilyActivity | null;
  weekendPlan: string;
  nightNote: string;
};

function todayInSeoul(now = new Date()): ContentDate {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

export function weatherSummary(weather: DayWeather | null): string | null {
  if (!weather) return null;
  const temp =
    weather.tempC !== null
      ? `${Math.round(weather.tempC)}도`
      : weather.tempMaxC !== null && weather.tempMinC !== null
        ? `${Math.round(weather.tempMinC)}도에서 ${Math.round(weather.tempMaxC)}도`
        : null;
  return temp ? `서울은 ${weather.label}, ${temp}예요.` : `서울은 ${weather.label}예요.`;
}

export function moodFrom(holidays: readonly string[], weather: DayWeather | null): DayMood {
  return {
    holidays,
    weatherKind: weather?.kind ?? null,
  };
}

export async function loadDayBrief(date: ContentDate = todayInSeoul()): Promise<DayBrief> {
  const [holidays, weather] = await Promise.all([holidayNamesFor(date), loadSeoulWeather()]);
  const mood = moodFrom(holidays, weather);
  const activities = activitiesForDay(date, mood, 3);
  return {
    date,
    holidays,
    weather,
    weatherText: weatherSummary(weather),
    weatherCredit: weather ? weatherSourceCredit(weather.source) : null,
    note: dayNote(date.month, mood, weatherSummary(weather)),
    prompt: promptForDay(date, mood),
    activities,
    mission: activities[0] ?? null,
    weekendPlan: weekendPlanForDay(date, mood),
    nightNote: nightNoteForDate(date),
  };
}
