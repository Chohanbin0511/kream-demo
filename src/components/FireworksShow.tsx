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
  FIREWORK_CHOICES,
  FIREWORK_LABELS,
  FIREWORK_STORAGE_KEY,
  parseFireworkChoice,
  planBurst,
  resolveFireworkKind,
  type BurstSeed,
  type FireworkChoice,
  type FireworkKind,
} from "@/lib/firework-kinds";
import {
  DEFAULT_NEWYEAR_TITLE,
  NEWYEAR_HEADING_STORAGE_KEY,
  cleanHeadingPart,
  greetingTitle,
  parseStoredHeading,
} from "@/lib/newyear-heading";
import {
  CUSTOM_WISH_STORAGE_KEY,
  NEW_YEAR_WISHES,
  createWishDeck,
  parseCustomWishes,
} from "@/lib/newyear-wishes";

type Particle = BurstSeed;

type Rocket = {
  x: number;
  y: number;
  targetY: number;
  color: string;
  kind: FireworkKind;
};

type PendingBurst = {
  frames: number;
  x: number;
  y: number;
  color: string;
  kind: FireworkKind;
  scale: number;
};

type WishPop = {
  id: number;
  text: string;
  x: number;
  y: number;
};

const COLORS = ["#ffbf1f", "#ff3b30", "#00c2ff", "#ff7a00", "#c44dff", "#3DDC64"];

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

function subscribeToHeading() {
  return () => {};
}

function readSavedHeading() {
  return window.localStorage.getItem(NEWYEAR_HEADING_STORAGE_KEY) ?? "";
}

function readServerHeading() {
  return "";
}

function subscribeToFireworkKind() {
  return () => {};
}

function readSavedFireworkKind() {
  return window.localStorage.getItem(FIREWORK_STORAGE_KEY) ?? "";
}

function readServerFireworkKind() {
  return "";
}

function writeGreetingUrl(name: string, title: string) {
  const url = new URL(window.location.href);
  if (name === "") url.searchParams.delete("n");
  else url.searchParams.set("n", name);
  if (title === DEFAULT_NEWYEAR_TITLE) url.searchParams.delete("t");
  else url.searchParams.set("t", title);
  window.history.replaceState(null, "", `${url.pathname}${url.search}`);
}

export default function FireworksShow({
  name,
  title,
  nameFromLink,
  titleFromLink,
}: {
  name: string;
  title: string;
  nameFromLink: boolean;
  titleFromLink: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const deckRef = useRef(createWishDeck(NEW_YEAR_WISHES));
  const editingRef = useRef(true);
  const kindRef = useRef<FireworkChoice>("random");
  const [bursts, setBursts] = useState(0);
  const [wishes, setWishes] = useState<WishPop[]>([]);
  const [light, setLight] = useState<SeaLight>("night");
  const [editing, setEditing] = useState(true);
  const [draftOverride, setDraftOverride] = useState<string | null>(null);
  const [chosenWishes, setChosenWishes] = useState<string[] | null>(null);
  const [formError, setFormError] = useState("");
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState<string | null>(null);
  const [shownName, setShownName] = useState(name);
  const [shownTitle, setShownTitle] = useState(title);
  const [headingChosen, setHeadingChosen] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [kindOverride, setKindOverride] = useState<FireworkChoice | null>(null);
  const savedWishText = useSyncExternalStore(subscribeToCustomWishes, readSavedWishText, readServerWishText);
  const savedKindText = useSyncExternalStore(subscribeToFireworkKind, readSavedFireworkKind, readServerFireworkKind);
  const kindChoice = kindOverride ?? parseFireworkChoice(savedKindText);
  const savedHeadingText = useSyncExternalStore(subscribeToHeading, readSavedHeading, readServerHeading);
  const savedHeading = parseStoredHeading(savedHeadingText);
  const savedWishes = parseCustomWishes(savedWishText);
  const draft = draftOverride ?? savedWishText;
  const customWishes = chosenWishes ?? savedWishes;
  const customWishKey = customWishes.join("\n");
  const nameValue = nameDraft ?? (nameFromLink ? name : (savedHeading?.name ?? name));
  const titleValue = titleDraft ?? (titleFromLink ? title : (savedHeading?.title ?? title));
  const visibleName = headingChosen || nameFromLink ? shownName : (savedHeading?.name ?? shownName);
  const visibleTitle = headingChosen || titleFromLink ? shownTitle : (savedHeading?.title ?? shownTitle);

  useEffect(() => {
    editingRef.current = editing;
  }, [editing]);

  useEffect(() => {
    kindRef.current = kindChoice;
  }, [kindChoice]);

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
    const pendingBursts: PendingBurst[] = [];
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
      const view = window.visualViewport;
      const ratio = window.devicePixelRatio || 1;
      width = Math.round(view?.width ?? window.innerWidth);
      height = Math.round(view?.height ?? window.innerHeight);
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function spawnBurst(x: number, y: number, color: string, kind: FireworkKind, scale: number) {
      const plan = planBurst(kind, x, y, color, Math.random, scale);
      particles.push(...plan.particles);
      for (const follow of plan.followUps) {
        pendingBursts.push({
          frames: follow.delay,
          x: follow.x,
          y: follow.y,
          color: Math.random() > 0.4 ? color : pickColor(),
          kind: follow.kind,
          scale: follow.scale,
        });
      }
    }

    function explode(x: number, y: number, color: string, kind: FireworkKind) {
      spawnBurst(x, y, color, kind, 1);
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
        kind: resolveFireworkKind(kindRef.current, Math.random),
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
        context.save();
        context.strokeStyle = rocket.color;
        context.lineWidth = 2.4;
        context.lineCap = "round";
        context.shadowColor = rocket.color;
        context.shadowBlur = 12;
        context.beginPath();
        context.moveTo(rocket.x, rocket.y + 18);
        context.lineTo(rocket.x, rocket.y);
        context.stroke();
        context.fillStyle = "#fff8e8";
        context.beginPath();
        context.arc(rocket.x, rocket.y, 3.1, 0, Math.PI * 2);
        context.fill();
        context.restore();
        if (rocket.y <= rocket.targetY) {
          explode(rocket.x, rocket.y, rocket.color, rocket.kind);
          rockets.splice(index, 1);
        }
      }

      for (let index = pendingBursts.length - 1; index >= 0; index -= 1) {
        const pending = pendingBursts[index];
        pending.frames -= 1;
        if (pending.frames > 0) continue;
        spawnBurst(pending.x, pending.y, pending.color, pending.kind, pending.scale);
        pendingBursts.splice(index, 1);
      }

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index];
        particle.vx *= particle.drag;
        particle.vy = particle.vy * particle.drag + particle.gravity;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= particle.decay;
        if (particle.life <= 0) {
          particles.splice(index, 1);
          continue;
        }
        const fade = Math.max(particle.life, 0);
        const speed = Math.hypot(particle.vx, particle.vy);
        const length = Math.max(particle.size * 6.5, speed * particle.streak);
        const dirX = speed < 0.05 ? 0 : particle.vx / speed;
        const dirY = speed < 0.05 ? 1 : particle.vy / speed;
        const tailX = particle.x - dirX * length;
        const tailY = particle.y - dirY * length;
        context.save();
        context.lineCap = "round";
        context.globalAlpha = fade * 0.28;
        context.strokeStyle = "rgba(8, 14, 24, 0.9)";
        context.lineWidth = particle.size + 2.4;
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(particle.x, particle.y);
        context.stroke();
        context.globalAlpha = fade;
        context.shadowColor = particle.color;
        context.shadowBlur = 12;
        context.strokeStyle = particle.color;
        context.lineWidth = Math.max(1.8, particle.size * 0.9);
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(particle.x, particle.y);
        context.stroke();
        context.shadowBlur = 0;
        context.strokeStyle = "rgba(255, 252, 244, 0.9)";
        context.lineWidth = Math.max(0.8, particle.size * 0.28);
        context.beginPath();
        context.moveTo(particle.x - dirX * length * 0.35, particle.y - dirY * length * 0.35);
        context.lineTo(particle.x, particle.y);
        context.stroke();
        context.restore();
      }

      frame = window.requestAnimationFrame(draw);
    }

    function onPointerDown(event: globalThis.PointerEvent) {
      if (editingRef.current) return;
      const target = event.target;
      if (target instanceof Element && target.closest(".wish-editor, .wish-edit-btn, .wish-share-btn, .firework-kinds")) return;
      launch(event.clientX, event.clientY);
    }

    resize();
    window.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown);
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      for (const timer of wishTimers) window.clearTimeout(timer);
    };
  }, []);

  function stopCanvas(event: PointerEvent<HTMLElement>) {
    event.stopPropagation();
  }

  function applyHeading() {
    const nextName = cleanHeadingPart(nameValue);
    const nextTitle = greetingTitle(titleValue);
    setShownName(nextName);
    setShownTitle(nextTitle);
    setHeadingChosen(true);
    setNameDraft(nextName);
    setTitleDraft(nextTitle);
    window.localStorage.setItem(
      NEWYEAR_HEADING_STORAGE_KEY,
      JSON.stringify({ name: nextName, title: nextTitle }),
    );
    writeGreetingUrl(nextName, nextTitle);
    document.title = nextName === "" ? nextTitle : `${nextName} ${nextTitle}`;
  }

  function startWithCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseCustomWishes(draft);
    if (parsed.length === 0) {
      setFormError("덕담을 한 줄 이상 적어 주세요.");
      return;
    }
    applyHeading();
    window.localStorage.setItem(CUSTOM_WISH_STORAGE_KEY, parsed.join("\n"));
    setChosenWishes(parsed);
    setDraftOverride(parsed.join("\n"));
    setFormError("");
    setWishes([]);
    setEditing(false);
  }

  function startWithDefaults() {
    applyHeading();
    window.localStorage.removeItem(CUSTOM_WISH_STORAGE_KEY);
    setChosenWishes([]);
    setFormError("");
    setWishes([]);
    setEditing(false);
  }

  function chooseKind(choice: FireworkChoice) {
    setKindOverride(choice);
    window.localStorage.setItem(FIREWORK_STORAGE_KEY, choice);
  }

  async function copyShareLink() {
    applyHeading();
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShareNote("링크를 복사했어요.");
    } catch {
      setShareNote(url);
    }
    window.setTimeout(() => setShareNote(""), 2200);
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
      {light === "day" || light === "glow" ? <div className="fireworks-shade" aria-hidden="true" /> : null}
      <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
      <div className="fireworks-copy">
        {visibleName === "" ? null : <p className="fireworks-name">{visibleName}</p>}
        <h1>{visibleTitle}</h1>
        {bursts === 0 || editing ? null : (
          <p className="fireworks-count" aria-live="polite">
            폭죽 {bursts}번
          </p>
        )}
      </div>
      {editing ? (
        <form className="wish-editor" onSubmit={startWithCustom} onPointerDown={stopCanvas}>
          <label htmlFor="greeting-name">받는 사람</label>
          <input
            id="greeting-name"
            value={nameValue}
            onChange={(event) => setNameDraft(event.target.value)}
            maxLength={24}
            placeholder="이름"
          />
          <label htmlFor="greeting-title">화면 제목</label>
          <input
            id="greeting-title"
            value={titleValue}
            onChange={(event) => setTitleDraft(event.target.value)}
            maxLength={24}
            placeholder={DEFAULT_NEWYEAR_TITLE}
          />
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
        <>
          <button
            type="button"
            className="wish-share-btn"
            onPointerDown={stopCanvas}
            onClick={() => void copyShareLink()}
          >
            링크 복사
          </button>
          <button
            type="button"
            className="wish-edit-btn"
            onPointerDown={stopCanvas}
            onClick={() => setEditing(true)}
          >
            덕담 바꾸기
          </button>
          {shareNote === "" ? null : <p className="wish-share-note">{shareNote}</p>}
          <div className="firework-kinds" role="radiogroup" aria-label="폭죽 종류" onPointerDown={stopCanvas}>
            {FIREWORK_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                role="radio"
                aria-checked={kindChoice === choice}
                data-active={kindChoice === choice}
                onClick={() => chooseKind(choice)}
              >
                {FIREWORK_LABELS[choice]}
              </button>
            ))}
          </div>
        </>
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
