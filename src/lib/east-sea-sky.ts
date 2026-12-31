export type SeaLight = "day" | "glow" | "night";

export type SkyStop = {
  hour: number;
  top: string;
  mid: string;
  horizon: string;
  sea: string;
  deep: string;
  stars: number;
  light: SeaLight;
};

export type SeaStar = {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  sparkle: boolean;
};

const STOPS: SkyStop[] = [
  { hour: 0, top: "#050914", mid: "#0c1730", horizon: "#1a2c48", sea: "#071422", deep: "#030910", stars: 1, light: "night" },
  { hour: 5.1, top: "#15203c", mid: "#4a3a58", horizon: "#d98462", sea: "#1a3144", deep: "#0c1c2a", stars: 0.42, light: "glow" },
  { hour: 6.6, top: "#6aa4d4", mid: "#f0c2a0", horizon: "#ffe0b4", sea: "#2d6d8c", deep: "#1a4d68", stars: 0.08, light: "glow" },
  { hour: 8.2, top: "#4f9fd4", mid: "#8ec8ea", horizon: "#d7eef8", sea: "#1f6f96", deep: "#14506e", stars: 0, light: "day" },
  { hour: 12, top: "#3d93cc", mid: "#7ebce4", horizon: "#d4eef8", sea: "#1c6a92", deep: "#124864", stars: 0, light: "day" },
  { hour: 15.6, top: "#4a8fbe", mid: "#e7b888", horizon: "#ffd2a0", sea: "#2a6a88", deep: "#1a4c64", stars: 0, light: "day" },
  { hour: 16.8, top: "#3d568c", mid: "#e07852", horizon: "#ffb15c", sea: "#3a536c", deep: "#243848", stars: 0.12, light: "glow" },
  { hour: 17.6, top: "#2a3a6e", mid: "#d45a48", horizon: "#ff9a4a", sea: "#2c4258", deep: "#182838", stars: 0.28, light: "glow" },
  { hour: 18.7, top: "#141c38", mid: "#5a3458", horizon: "#b85a4c", sea: "#122033", deep: "#0a1420", stars: 0.72, light: "night" },
  { hour: 20.2, top: "#050914", mid: "#0c1730", horizon: "#1a2c48", sea: "#071422", deep: "#030910", stars: 1, light: "night" },
  { hour: 24, top: "#050914", mid: "#0c1730", horizon: "#1a2c48", sea: "#071422", deep: "#030910", stars: 1, light: "night" },
];

function hash(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function mixChannel(from: number, to: number, amount: number): number {
  return Math.round(from + (to - from) * amount);
}

function parseHex(color: string): [number, number, number] {
  return [
    Number.parseInt(color.slice(1, 3), 16),
    Number.parseInt(color.slice(3, 5), 16),
    Number.parseInt(color.slice(5, 7), 16),
  ];
}

export function mixHex(from: string, to: string, amount: number): string {
  const start = parseHex(from);
  const end = parseHex(to);
  const mixed = start.map((channel, index) => mixChannel(channel, end[index] ?? channel, amount));
  return `#${mixed.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export function seoulHour(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
  const second = Number(parts.find((part) => part.type === "second")?.value ?? "0");
  return hour + minute / 60 + second / 3600;
}

export function skyAt(hour: number): SkyStop {
  const wrapped = ((hour % 24) + 24) % 24;
  let index = 0;
  while (index < STOPS.length - 1 && (STOPS[index + 1]?.hour ?? 24) < wrapped) index += 1;
  const from = STOPS[index] ?? STOPS[0];
  const to = STOPS[index + 1] ?? from;
  if (!from || !to || to.hour === from.hour) return from ?? STOPS[0]!;
  const amount = (wrapped - from.hour) / (to.hour - from.hour);
  const light = amount < 0.5 ? from.light : to.light;
  return {
    hour: wrapped,
    top: mixHex(from.top, to.top, amount),
    mid: mixHex(from.mid, to.mid, amount),
    horizon: mixHex(from.horizon, to.horizon, amount),
    sea: mixHex(from.sea, to.sea, amount),
    deep: mixHex(from.deep, to.deep, amount),
    stars: from.stars + (to.stars - from.stars) * amount,
    light,
  };
}

export function createSeaStars(count: number): SeaStar[] {
  return Array.from({ length: count }, (_, index) => {
    const sparkle = hash(index * 5 + 4) > 0.82;
    return {
      x: hash(index * 5 + 1),
      y: hash(index * 5 + 2) * 0.9,
      size: sparkle ? 1.7 : 0.55 + hash(index * 5 + 3) * 1.05,
      phase: hash(index * 5 + 5) * Math.PI * 2,
      speed: 0.7 + hash(index * 7 + 9) * 2.6,
      sparkle,
    };
  });
}

function sunPlace(hour: number, width: number, height: number, horizon: number) {
  const rise = 7.55;
  const set = 17.45;
  if (hour < rise - 0.35 || hour > set + 0.35) return null;
  const progress = Math.min(1, Math.max(0, (hour - rise) / (set - rise)));
  const arc = Math.sin(progress * Math.PI);
  return {
    x: width * (0.16 + progress * 0.68),
    y: horizon - arc * height * 0.42,
    glow: hour < rise + 0.8 || hour > set - 1.1,
  };
}

function moonPlace(hour: number, width: number, height: number) {
  if (hour > 5.4 && hour < 18.8) return null;
  const nightHour = hour >= 18.8 ? hour - 18.8 : hour + 5.2;
  return {
    x: width * (0.72 - nightHour * 0.018),
    y: height * (0.16 + Math.abs(nightHour - 4) * 0.012),
  };
}

export function drawEastSea(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeMs: number,
  hour: number,
  stars: SeaStar[],
) {
  const sky = skyAt(hour);
  const horizon = height * 0.63;
  const skyFill = context.createLinearGradient(0, 0, 0, horizon);
  skyFill.addColorStop(0, sky.top);
  skyFill.addColorStop(0.58, sky.mid);
  skyFill.addColorStop(1, sky.horizon);
  context.fillStyle = skyFill;
  context.fillRect(0, 0, width, horizon + 2);

  if (sky.stars > 0.02) {
    for (const star of stars) {
      const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(timeMs * 0.001 * star.speed + star.phase));
      const alpha = sky.stars * twinkle;
      const x = star.x * width;
      const y = star.y * horizon;
      context.globalAlpha = alpha;
      context.fillStyle = "#fff6df";
      context.beginPath();
      context.arc(x, y, star.size, 0, Math.PI * 2);
      context.fill();
      if (star.sparkle && twinkle > 0.68) {
        const glow = context.createRadialGradient(x, y, 0, x, y, star.size * 6);
        glow.addColorStop(0, "rgba(255, 246, 223, 0.95)");
        glow.addColorStop(1, "rgba(255, 246, 223, 0)");
        context.globalAlpha = alpha;
        context.fillStyle = glow;
        context.beginPath();
        context.arc(x, y, star.size * 6, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }

  const sun = sunPlace(hour, width, height, horizon);
  if (sun) {
    const glow = context.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, sun.glow ? 160 : 70);
    glow.addColorStop(0, sun.glow ? "rgba(255, 214, 140, 0.95)" : "rgba(255, 244, 214, 0.95)");
    glow.addColorStop(0.35, sun.glow ? "rgba(255, 140, 72, 0.45)" : "rgba(255, 236, 190, 0.28)");
    glow.addColorStop(1, "rgba(255, 160, 80, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(sun.x, sun.y, sun.glow ? 160 : 70, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = sun.glow ? "#ffd27a" : "#fff4d2";
    context.beginPath();
    context.arc(sun.x, sun.y, sun.glow ? 16 : 12, 0, Math.PI * 2);
    context.fill();
  }

  const moon = moonPlace(hour, width, height);
  if (moon) {
    const glow = context.createRadialGradient(moon.x, moon.y, 2, moon.x, moon.y, 36);
    glow.addColorStop(0, "rgba(236, 242, 255, 0.9)");
    glow.addColorStop(1, "rgba(180, 200, 230, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(moon.x, moon.y, 36, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e7eefc";
    context.beginPath();
    context.arc(moon.x, moon.y, 9, 0, Math.PI * 2);
    context.fill();
  }

  const seaFill = context.createLinearGradient(0, horizon, 0, height);
  seaFill.addColorStop(0, sky.sea);
  seaFill.addColorStop(1, sky.deep);
  context.fillStyle = seaFill;
  context.fillRect(0, horizon, width, height - horizon);

  if (sun) {
    for (let glint = 0; glint < 14; glint += 1) {
      const y = horizon + 10 + glint * 12;
      const wobble = Math.sin(timeMs * 0.0024 + glint * 0.8) * (5 + glint * 0.5);
      const span = 14 + glint * 2.2;
      context.globalAlpha = (sun.glow ? 0.42 : 0.2) * (1 - glint / 16);
      context.fillStyle = sun.glow ? "#ffc27a" : "#fff1cc";
      context.fillRect(sun.x - span / 2 + wobble, y, span, 2.4);
    }
    context.globalAlpha = 1;
  }

  context.lineWidth = 1.2;
  for (let band = 0; band < 6; band += 1) {
    const base = horizon + 18 + band * ((height - horizon - 24) / 6) + (band % 2) * 7;
    context.beginPath();
    context.strokeStyle = band % 2 === 0 ? "rgba(255, 255, 255, 0.14)" : "rgba(8, 20, 32, 0.16)";
    for (let x = 0; x <= width; x += 7) {
      const wave =
        Math.sin(x * 0.013 + timeMs * 0.001 + band * 1.4) * (2.4 + band * 0.5) +
        Math.sin(x * 0.037 - timeMs * 0.0008 + band * 0.6) * (1.2 + (band % 3) * 0.4) +
        Math.sin(x * 0.071 + timeMs * 0.0015 + band) * 0.6;
      const y = base + wave;
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
}
