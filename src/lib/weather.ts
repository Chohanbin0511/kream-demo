export type WeatherKind = "clear" | "cloud" | "rain" | "snow" | "storm" | "fog";

export type WeatherSource = "open-meteo" | "wttr";

export type DayWeather = {
  kind: WeatherKind;
  label: string;
  tempC: number | null;
  tempMaxC: number | null;
  tempMinC: number | null;
  source: WeatherSource;
};

const SEOUL = { latitude: 37.5665, longitude: 126.978 } as const;
const CACHE_MS = 30 * 60 * 1000;
const FAIL_CACHE_MS = 5 * 60 * 1000;

let cache: { at: number; weather: DayWeather | null } | null = null;

export function weatherLabel(kind: WeatherKind): string {
  switch (kind) {
    case "clear":
      return "맑음";
    case "cloud":
      return "흐림";
    case "rain":
      return "비";
    case "snow":
      return "눈";
    case "storm":
      return "천둥번개";
    case "fog":
      return "안개";
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

export function weatherSourceCredit(source: WeatherSource): { label: string; href: string } {
  switch (source) {
    case "open-meteo":
      return { label: "Open-Meteo", href: "https://open-meteo.com/" };
    case "wttr":
      return { label: "wttr.in", href: "https://wttr.in/" };
    default: {
      const exhaustive: never = source;
      return exhaustive;
    }
  }
}

export function kindFromWmo(code: number): WeatherKind {
  if (code === 0 || code === 1) return "clear";
  if (code === 2 || code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if (code >= 95) return "storm";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
  return "cloud";
}

export function kindFromWttr(code: number): WeatherKind {
  if (code === 113) return "clear";
  if (code === 116 || code === 119 || code === 122) return "cloud";
  if (code === 143 || code === 248 || code === 260) return "fog";
  if (code === 200 || code === 386 || code === 389 || code === 392 || code === 395) return "storm";
  if (
    code === 179 ||
    code === 182 ||
    code === 185 ||
    code === 227 ||
    code === 230 ||
    code === 281 ||
    code === 284 ||
    code === 311 ||
    code === 314 ||
    code === 317 ||
    code === 320 ||
    (code >= 323 && code <= 338) ||
    code === 350 ||
    (code >= 362 && code <= 377)
  ) {
    return "snow";
  }
  if (
    code === 176 ||
    (code >= 263 && code <= 266) ||
    (code >= 293 && code <= 308) ||
    (code >= 353 && code <= 359)
  ) {
    return "rain";
  }
  return "cloud";
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function firstNumber(value: unknown): number | null {
  if (Array.isArray(value)) return asNumber(value[0]);
  return asNumber(value);
}

export function parseOpenMeteo(payload: unknown): DayWeather | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as {
    current?: { temperature_2m?: unknown; weather_code?: unknown };
    daily?: {
      weather_code?: unknown;
      temperature_2m_max?: unknown;
      temperature_2m_min?: unknown;
    };
  };
  const code = asNumber(data.current?.weather_code) ?? firstNumber(data.daily?.weather_code);
  if (code === null) return null;
  const kind = kindFromWmo(code);
  return {
    kind,
    label: weatherLabel(kind),
    tempC: asNumber(data.current?.temperature_2m),
    tempMaxC: firstNumber(data.daily?.temperature_2m_max),
    tempMinC: firstNumber(data.daily?.temperature_2m_min),
    source: "open-meteo",
  };
}

export function parseWttr(payload: unknown): DayWeather | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as {
    current_condition?: Array<{ temp_C?: unknown; weatherCode?: unknown }>;
    weather?: Array<{ maxtempC?: unknown; mintempC?: unknown }>;
  };
  const current = data.current_condition?.[0];
  const code = asNumber(current?.weatherCode);
  if (code === null) return null;
  const kind = kindFromWttr(code);
  const today = data.weather?.[0];
  return {
    kind,
    label: weatherLabel(kind),
    tempC: asNumber(current?.temp_C),
    tempMaxC: asNumber(today?.maxtempC),
    tempMinC: asNumber(today?.mintempC),
    source: "wttr",
  };
}

async function readJson(url: string): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(4000),
    cache: "no-store",
  });
  if (!response.ok) return null;
  return response.json();
}

async function fetchOpenMeteo(): Promise<DayWeather | null> {
  const params = new URLSearchParams({
    latitude: String(SEOUL.latitude),
    longitude: String(SEOUL.longitude),
    current: "temperature_2m,weather_code,precipitation",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
    timezone: "Asia/Seoul",
    forecast_days: "1",
  });
  try {
    return parseOpenMeteo(await readJson(`https://api.open-meteo.com/v1/forecast?${params}`));
  } catch {
    return null;
  }
}

async function fetchWttr(): Promise<DayWeather | null> {
  try {
    return parseWttr(await readJson("https://wttr.in/Seoul?format=j1"));
  } catch {
    return null;
  }
}

export async function loadSeoulWeather(now = Date.now()): Promise<DayWeather | null> {
  if (cache) {
    const ttl = cache.weather ? CACHE_MS : FAIL_CACHE_MS;
    if (now - cache.at < ttl) return cache.weather;
  }

  const weather = (await fetchOpenMeteo()) ?? (await fetchWttr());
  cache = { at: now, weather };
  return weather;
}

export function resetWeatherCache(): void {
  cache = null;
}
