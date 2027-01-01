"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type PointerEvent,
} from "react";
import {
  createShootingStar,
  drawShootingStars,
  shouldSpawnShootingStar,
  skyAtAltitude,
  solarPosition,
  type SeaLight,
  type ShootingStar,
} from "@/lib/east-sea-sky";
import {
  CUSTOM_WISH_STORAGE_KEY,
  NEW_YEAR_WISHES,
  createWishDeck,
  parseCustomWishes,
} from "@/lib/newyear-wishes";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
};

type Rocket = {
  x: number;
  y: number;
  targetY: number;
  color: string;
};

type WishPop = {
  id: number;
  text: string;
  x: number;
  y: number;
};

const COLORS = ["#ffd166", "#ff6b6b", "#7bdff2", "#f7f1e3", "#c77dff", "#80ed99"];

function subscribeToCustomWishes() {
  return () => {};
}

function readSavedWishText() {
  return window.localStorage.getItem(CUSTOM_WISH_STORAGE_KEY) ?? "";
}

function readServerWishText() {
  return "";
}

function pickColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)] ?? "#ffd166";
}

export default function FireworksShow({ name }: { name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const deckRef = useRef(createWishDeck(NEW_YEAR_WISHES));
  const editingRef = useRef(true);
  const [bursts, setBursts] = useState(0);
  const [wishes, setWishes] = useState<WishPop[]>([]);
  const [light, setLight] = useState<SeaLight>("night");
  const [editing, setEditing] = useState(true);
  const [draftOverride, setDraftOverride] = useState<string | null>(null);
  const [chosenWishes, setChosenWishes] = useState<string[] | null>(null);
  const [formError, setFormError] = useState("");
  const savedWishText = useSyncExternalStore(subscribeToCustomWishes, readSavedWishText, readServerWishText);
  const savedWishes = parseCustomWishes(savedWishText);
  const draft = draftOverride ?? savedWishText;
  const customWishes = chosenWishes ?? savedWishes;
  const customWishKey = customWishes.join("\n");

  useEffect(() => {
    editingRef.current = editing;
  }, [editing]);

  useEffect(() => {
    const next = customWishKey === "" ? NEW_YEAR_WISHES : customWishKey.split("\n");
    deckRef.current = createWishDeck(next);
  }, [customWishKey]);

  useEffect(() => {
    const surface = canvasRef.current;
    if (!surface) return;
    const drawing = surface.getContext("2d");
    if (!drawing) return;
    const canvas = surface;
    const context = drawing;

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];
    const shootingStars: ShootingStar[] = [];
    const nextWish = () => deckRef.current();
    const wishTimers: number[] = [];
    let wishId = 0;
    let frame = 0;
    let width = 0;
    let height = 0;
    let clicks = 0;
    let shownLight: SeaLight = "night";

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function explode(x: number, y: number, color: string) {
      for (let index = 0; index < 56; index += 1) {
        const angle = (Math.PI * 2 * index) / 56 + Math.random() * 0.2;
        const speed = 1.6 + Math.random() * 3.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: Math.random() > 0.35 ? color : pickColor(),
          size: 1.4 + Math.random() * 1.8,
        });
      }
      setBursts((count) => count + 1);
      wishId += 1;
      const id = wishId;
      const text = nextWish();
      const left = Math.min(Math.max(x, 110), Math.max(110, width - 110));
      setWishes((current) => [...current.slice(-2), { id, text, x: left, y }]);
      wishTimers.push(
        window.setTimeout(() => {
          setWishes((current) => current.filter((wish) => wish.id !== id));
        }, 2800),
      );
    }

    function launch(clientX: number, clientY: number) {
      rockets.push({
        x: clientX,
        y: height - 12,
        targetY: Math.max(80, clientY),
        color: pickColor(),
      });
      clicks += 1;
      if (shootingStars.length === 0 && shouldSpawnShootingStar(clicks, Math.random())) {
        shootingStars.push(createShootingStar(width, height, Math.random()));
      }
    }

    function draw() {
      const now = new Date();
      const sky = skyAtAltitude(solarPosition(now).altitude);
      if (sky.light !== shownLight) {
        shownLight = sky.light;
        setLight(sky.light);
      }
      for (let index = shootingStars.length - 1; index >= 0; index -= 1) {
        const star = shootingStars[index];
        star.x += star.vx;
        star.y += star.vy;
        star.life -= 0.012;
        if (star.life <= 0 || star.x < -80 || star.x > width + 80) shootingStars.splice(index, 1);
      }
      context.clearRect(0, 0, width, height);
      drawShootingStars(context, shootingStars, width, height * 0.62);

      for (let index = rockets.length - 1; index >= 0; index -= 1) {
        const rocket = rockets[index];
        rocket.y -= 9;
        context.beginPath();
        context.fillStyle = rocket.color;
        context.arc(rocket.x, rocket.y, 2.4, 0, Math.PI * 2);
        context.fill();
        if (rocket.y <= rocket.targetY) {
          explode(rocket.x, rocket.y, rocket.color);
          rockets.splice(index, 1);
        }
      }

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.035;
        particle.life -= 0.016;
        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }
        context.globalAlpha = Math.max(particle.life, 0);
        context.beginPath();
        context.fillStyle = particle.color;
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
      }

      frame = window.requestAnimationFrame(draw);
    }

    function onPointerDown(event: globalThis.PointerEvent) {
      if (editingRef.current) return;
      const target = event.target;
      if (target instanceof Element && target.closest(".wish-editor, .wish-edit-btn")) return;
      launch(event.clientX, event.clientY);
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown);
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      for (const timer of wishTimers) window.clearTimeout(timer);
    };
  }, []);

  function stopCanvas(event: PointerEvent<HTMLElement>) {
    event.stopPropagation();
  }

  function startWithCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseCustomWishes(draft);
    if (parsed.length === 0) {
      setFormError("덕담을 한 줄 이상 적어 주세요.");
      return;
    }
    window.localStorage.setItem(CUSTOM_WISH_STORAGE_KEY, parsed.join("\n"));
    setChosenWishes(parsed);
    setDraftOverride(parsed.join("\n"));
    setFormError("");
    setWishes([]);
    setEditing(false);
  }

  function startWithDefaults() {
    window.localStorage.removeItem(CUSTOM_WISH_STORAGE_KEY);
    setChosenWishes([]);
    setFormError("");
    setWishes([]);
    setEditing(false);
  }

  return (
    <main className="fireworks-page" data-light={light}>
      {light === "day" ? (
        <video
          className="fireworks-sea"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/east-sea-day.jpg"
          aria-hidden="true"
        >
          <source src="/east-sea-day.mp4" type="video/mp4" />
        </video>
      ) : null}
      <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
      <div className="fireworks-copy">
        {name === "" ? null : <p className="fireworks-name">{name}</p>}
        <h1>새해 덕담</h1>
        {bursts === 0 || editing ? null : (
          <p className="fireworks-count" aria-live="polite">
            폭죽 {bursts}번
          </p>
        )}
      </div>
      {editing ? (
        <form className="wish-editor" onSubmit={startWithCustom} onPointerDown={stopCanvas}>
          <label htmlFor="custom-wishes">폭죽에 나올 덕담을 적어 주세요</label>
          <p>한 줄에 하나씩 적으면, 누를 때마다 그 문구가 나와요.</p>
          <textarea
            id="custom-wishes"
            value={draft}
            onChange={(event) => setDraftOverride(event.target.value)}
            rows={6}
            placeholder={"올해는 웃을 일이 많길\n올해는 몸이 가볍길"}
          />
          {formError === "" ? null : <p className="wish-editor-error">{formError}</p>}
          <div className="wish-editor-actions">
            <button type="submit">이 덕담으로 시작</button>
            <button type="button" onClick={startWithDefaults}>
              기본 덕담으로 시작
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          className="wish-edit-btn"
          onPointerDown={stopCanvas}
          onClick={() => setEditing(true)}
        >
          덕담 바꾸기
        </button>
      )}
      {wishes.map((wish) => (
        <p
          key={wish.id}
          className="firework-wish"
          data-below={wish.y < 140}
          style={{ left: wish.x, top: wish.y }}
        >
          {wish.text}
        </p>
      ))}
    </main>
  );
}
