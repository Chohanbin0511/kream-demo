export type SeaLight = "day" | "glow" | "night";

export type SkyStop = {
  altitude: number;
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

export type SolarView = {
  altitude: number;
  azimuth: number;
  visible: boolean;
  x: number;
  y: number;
};

export type ShootingStar = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
};

const STOPS: SkyStop[] = [
  { altitude: -18, top: "#04070f", mid: "#0a1326", horizon: "#15243c", sea: "#06111c", deep: "#02060c", stars: 1, light: "night" },
  { altitude: -10, top: "#0b1428", mid: "#24304c", horizon: "#6a4560", sea: "#102033", deep: "#08141f", stars: 0.7, light: "night" },
  { altitude: -4, top: "#1a2748", mid: "#8a4d62", horizon: "#e08962", sea: "#1a3348", deep: "#0e2030", stars: 0.28, light: "glow" },
  { altitude: 0, top: "#3d5f96", mid: "#e08a68", horizon: "#ffc07a", sea: "#2a536c", deep: "#1a384c", stars: 0.06, light: "glow" },
  { altitude: 6, top: "#5b97c8", mid: "#f0c4a0", horizon: "#ffe2bc", sea: "#2d6d8c", deep: "#1c5068", stars: 0, light: "glow" },
  { altitude: 16, top: "#4a96cc", mid: "#8ec4e6", horizon: "#d7eef8", sea: "#1f6a90", deep: "#14506c", stars: 0, light: "day" },
  { altitude: 40, top: "#3b8fc8", mid: "#79b8e0", horizon: "#d2ecf6", sea: "#1b648c", deep: "#124864", stars: 0, light: "day" },
];

const SEOUL = { lat: 37.5665, lon: 126.978 };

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

function seoulParts(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? "0");
  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

export function seoulHour(now: Date = new Date()): number {
  const parts = seoulParts(now);
  return parts.hour + parts.minute / 60 + parts.second / 3600;
}

function dayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 0);
  const current = Date.UTC(year, month - 1, day);
  return Math.round((current - start) / 86_400_000);
}

export function solarPosition(now: Date = new Date()): { altitude: number; azimuth: number } {
  const parts = seoulParts(now);
  const hour = parts.hour + parts.minute / 60 + parts.second / 3600;
  const n = dayOfYear(parts.year, parts.month, parts.day);
  const gamma = ((2 * Math.PI) / 365) * (n - 1 + (hour - 12) / 24);
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const timeOffset = eqTime + 4 * SEOUL.lon - 60 * 9;
  const trueSolar = hour * 60 + timeOffset;
  const hourAngle = ((trueSolar / 4 - 180) * Math.PI) / 180;
  const lat = (SEOUL.lat * Math.PI) / 180;
  const cosZenith =
    Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(hourAngle);
  const zenith = Math.acos(Math.min(1, Math.max(-1, cosZenith)));
  const altitude = 90 - (zenith * 180) / Math.PI;
  const azimuthRad = Math.atan2(
    Math.sin(hourAngle),
    Math.cos(hourAngle) * Math.sin(lat) - Math.tan(decl) * Math.cos(lat),
  );
  const azimuth = ((azimuthRad * 180) / Math.PI + 180 + 360) % 360;
  return { altitude, azimuth };
}

export function skyAtAltitude(altitude: number): SkyStop {
  let index = 0;
  while (index < STOPS.length - 1 && (STOPS[index + 1]?.altitude ?? 90) < altitude) index += 1;
  const from = STOPS[index] ?? STOPS[0];
  const to = STOPS[index + 1] ?? from;
  if (!from || !to || to.altitude === from.altitude) return from ?? STOPS[0]!;
  const amount = Math.min(1, Math.max(0, (altitude - from.altitude) / (to.altitude - from.altitude)));
  return {
    altitude,
    top: mixHex(from.top, to.top, amount),
    mid: mixHex(from.mid, to.mid, amount),
    horizon: mixHex(from.horizon, to.horizon, amount),
    sea: mixHex(from.sea, to.sea, amount),
    deep: mixHex(from.deep, to.deep, amount),
    stars: from.stars + (to.stars - from.stars) * amount,
    light: amount < 0.5 ? from.light : to.light,
  };
}

export function skyAt(hour: number, now: Date = new Date()): SkyStop {
  void hour;
  return skyAtAltitude(solarPosition(now).altitude);
}

export function sunOnEastSea(now: Date, width: number, height: number, horizon: number): SolarView {
  const sun = solarPosition(now);
  const visible = sun.altitude > -1.8 && sun.azimuth >= 55 && sun.azimuth <= 205;
  const x = width * (0.12 + ((sun.azimuth - 55) / 150) * 0.76);
  const y = horizon - (Math.max(sun.altitude, -1.8) / 58) * (horizon * 0.9);
  return { ...sun, visible, x, y };
}

export function createSeaStars(count: number): SeaStar[] {
  return Array.from({ length: count }, (_, index) => {
    const sparkle = hash(index * 5 + 4) > 0.84;
    return {
      x: hash(index * 5 + 1),
      y: hash(index * 5 + 2) * 0.88,
      size: sparkle ? 1.55 : 0.45 + hash(index * 5 + 3) * 0.95,
      phase: hash(index * 5 + 5) * Math.PI * 2,
      speed: 0.7 + hash(index * 7 + 9) * 2.6,
      sparkle,
    };
  });
}

export function shouldSpawnShootingStar(clicks: number, roll: number): boolean {
  return clicks >= 3 && roll < 0.34;
}

export function createShootingStar(width: number, height: number, roll: number): ShootingStar {
  const fromLeft = roll < 0.5;
  return {
    x: fromLeft ? -20 : width + 20,
    y: height * (0.08 + (roll % 0.5) * 0.42),
    vx: fromLeft ? 7.4 : -7.4,
    vy: 1.6 + (roll % 0.3) * 2,
    life: 1,
  };
}

function waveY(x: number, timeMs: number, amp: number, phase: number): number {
  return (
    Math.sin(x * 0.012 + timeMs * 0.0011 + phase) * amp +
    Math.sin(x * 0.031 - timeMs * 0.0007 + phase * 1.7) * amp * 0.38 +
    Math.sin(x * 0.067 + timeMs * 0.0016 + phase * 0.4) * amp * 0.16
  );
}

function drawClouds(
  context: CanvasRenderingContext2D,
  width: number,
  horizon: number,
  timeMs: number,
  altitude: number,
) {
  if (altitude < -8) return;
  const warmth = altitude < 8 ? 1 : 0.35;
  context.save();
  for (let index = 0; index < 6; index += 1) {
    const drift = ((timeMs * 0.006 + index * 210) % (width + 320)) - 160;
    const y = horizon * (0.16 + hash(index + 3) * 0.34);
    const scale = 70 + hash(index + 8) * 80;
    const cloud = context.createRadialGradient(drift, y, 4, drift, y, scale);
    const tint = altitude < 4 ? "255, 206, 168" : "244, 250, 255";
    cloud.addColorStop(0, `rgba(${tint}, ${0.16 + warmth * 0.1})`);
    cloud.addColorStop(1, `rgba(${tint}, 0)`);
    context.fillStyle = cloud;
    context.beginPath();
    context.ellipse(drift, y, scale * 1.5, scale * 0.55, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawShootingStars(
  context: CanvasRenderingContext2D,
  stars: ShootingStar[],
  width: number,
  horizon: number,
) {
  context.save();
  context.beginPath();
  context.rect(0, 0, width, horizon);
  context.clip();
  for (const star of stars) {
    const tailX = star.x - star.vx * 14;
    const tailY = star.y - star.vy * 14;
    const trail = context.createLinearGradient(tailX, tailY, star.x, star.y);
    trail.addColorStop(0, "rgba(255, 246, 223, 0)");
    trail.addColorStop(1, "rgba(255, 250, 236, 0.95)");
    context.strokeStyle = trail;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(tailX, tailY);
    context.lineTo(star.x, star.y);
    context.stroke();
    context.fillStyle = "#fffaf0";
    context.beginPath();
    context.arc(star.x, star.y, 1.8, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

export function drawEastSea(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  timeMs: number,
  now: Date,
  stars: SeaStar[],
  shootingStars: ShootingStar[] = [],
) {
  const sun = solarPosition(now);
  const sky = skyAtAltitude(sun.altitude);
  const horizon = height * 0.62;
  const skyFill = context.createLinearGradient(0, 0, 0, horizon);
  skyFill.addColorStop(0, sky.top);
  skyFill.addColorStop(0.46, sky.mid);
  skyFill.addColorStop(0.82, sky.horizon);
  skyFill.addColorStop(1, mixHex(sky.horizon, sky.sea, 0.35));
  context.fillStyle = skyFill;
  context.fillRect(0, 0, width, horizon + 1);

  const view = sunOnEastSea(now, width, height, horizon);
  if (view.visible && view.altitude < 12) {
    const bloom = context.createRadialGradient(view.x, Math.min(view.y, horizon), 10, view.x, horizon, width * 0.55);
    bloom.addColorStop(0, "rgba(255, 176, 96, 0.42)");
    bloom.addColorStop(1, "rgba(255, 140, 80, 0)");
    context.fillStyle = bloom;
    context.fillRect(0, 0, width, horizon);
  }

  drawClouds(context, width, horizon, timeMs, sun.altitude);

  if (sky.stars > 0.02) {
    for (const star of stars) {
      const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(timeMs * 0.001 * star.speed + star.phase));
      const alpha = sky.stars * twinkle;
      const x = star.x * width;
      const y = star.y * horizon;
      context.globalAlpha = alpha;
      context.fillStyle = "#fff6df";
      context.beginPath();
      context.arc(x, y, star.size, 0, Math.PI * 2);
      context.fill();
      if (star.sparkle && twinkle > 0.7) {
        const glow = context.createRadialGradient(x, y, 0, x, y, star.size * 5.5);
        glow.addColorStop(0, "rgba(255, 246, 223, 0.9)");
        glow.addColorStop(1, "rgba(255, 246, 223, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(x, y, star.size * 5.5, 0, Math.PI * 2);
        context.fill();
      }
    }
    context.globalAlpha = 1;
  }

  drawShootingStars(context, shootingStars, width, horizon);

  if (view.visible) {
    const radius = view.altitude < 4 ? 18 : 13;
    const glowRadius = view.altitude < 4 ? 150 : 64;
    const glow = context.createRadialGradient(view.x, view.y, 3, view.x, view.y, glowRadius);
    glow.addColorStop(0, view.altitude < 4 ? "rgba(255, 214, 140, 0.95)" : "rgba(255, 248, 226, 0.9)");
    glow.addColorStop(0.28, view.altitude < 4 ? "rgba(255, 146, 78, 0.4)" : "rgba(255, 236, 190, 0.22)");
    glow.addColorStop(1, "rgba(255, 170, 90, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(view.x, view.y, glowRadius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = view.altitude < 4 ? "#ffd27a" : "#fff6dc";
    context.beginPath();
    context.arc(view.x, view.y, radius, 0, Math.PI * 2);
    context.fill();
  }

  if (sun.altitude < -4) {
    const moonX = width * 0.74;
    const moonY = height * 0.16;
    const glow = context.createRadialGradient(moonX, moonY, 2, moonX, moonY, 42);
    glow.addColorStop(0, "rgba(236, 242, 255, 0.85)");
    glow.addColorStop(1, "rgba(180, 200, 230, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(moonX, moonY, 42, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#e7eefc";
    context.beginPath();
    context.arc(moonX, moonY, 10, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "rgba(170, 186, 210, 0.35)";
    context.beginPath();
    context.arc(moonX - 3, moonY - 2, 2.2, 0, Math.PI * 2);
    context.arc(moonX + 3, moonY + 2, 1.6, 0, Math.PI * 2);
    context.fill();
  }

  const seaFill = context.createLinearGradient(0, horizon, 0, height);
  seaFill.addColorStop(0, mixHex(sky.horizon, sky.sea, 0.55));
  seaFill.addColorStop(0.18, sky.sea);
  seaFill.addColorStop(1, sky.deep);
  context.fillStyle = seaFill;
  context.fillRect(0, horizon, width, height - horizon);

  if (view.visible) {
    context.save();
    context.beginPath();
    context.rect(0, horizon, width, height - horizon);
    context.clip();
    const shimmer = context.createRadialGradient(view.x, horizon, 6, view.x, horizon + 40, (height - horizon) * 0.9);
    shimmer.addColorStop(0, view.altitude < 5 ? "rgba(255, 206, 140, 0.55)" : "rgba(255, 244, 214, 0.28)");
    shimmer.addColorStop(0.45, view.altitude < 5 ? "rgba(255, 176, 96, 0.16)" : "rgba(255, 244, 214, 0.08)");
    shimmer.addColorStop(1, "rgba(255, 196, 120, 0)");
    context.fillStyle = shimmer;
    context.fillRect(0, horizon, width, height - horizon);
    for (let glint = 0; glint < 9; glint += 1) {
      const y = horizon + 14 + glint * ((height - horizon) / 12);
      const wobble = waveY(view.x, timeMs, 8 + glint, glint);
      context.globalAlpha = (view.altitude < 5 ? 0.34 : 0.16) * (1 - glint / 11);
      context.strokeStyle = view.altitude < 5 ? "#ffd7a0" : "#fff6dc";
      context.lineWidth = 1.4;
      context.beginPath();
      context.moveTo(view.x - 12 + wobble, y);
      context.lineTo(view.x + 12 + wobble, y);
      context.stroke();
    }
    context.restore();
    context.globalAlpha = 1;
  }

  for (let band = 0; band < 11; band += 1) {
    const base = horizon + 10 + band * ((height - horizon - 16) / 11);
    const amp = 1.4 + band * 0.45;
    context.beginPath();
    context.strokeStyle = band % 2 === 0 ? "rgba(255, 255, 255, 0.1)" : "rgba(4, 16, 28, 0.12)";
    context.lineWidth = 1;
    for (let x = 0; x <= width; x += 6) {
      const y = base + waveY(x, timeMs, amp, band * 0.9);
      if (x === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }

  context.beginPath();
  context.strokeStyle = "rgba(255, 255, 255, 0.22)";
  context.lineWidth = 1.5;
  for (let x = 0; x <= width; x += 6) {
    const y = horizon + 1.5 + waveY(x, timeMs, 1.3, 0.2);
    if (x === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.stroke();
}
