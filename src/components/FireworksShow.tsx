"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type PointerEvent,
} from "react";
import type { GrandFireworks as GrandFireworksEngine } from "grand-fireworks-js";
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
  burstPoint,
  parseFireworkChoice,
  resolveFireworkKind,
  shellBurst,
  shellColorsForKind,
  shellTypeForKind,
  type FireworkChoice,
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

type WishPop = {
  id: number;
  text: string;
  x: number;
  y: number;
  below: boolean;
};

const MAX_ROCKETS = 8;

type FsElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FsDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function fullscreenElement() {
  const doc = document as FsDocument;
  return document.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function isLandscapeShow() {
  return (
    window.matchMedia("(orientation: landscape) and (pointer: coarse)").matches ||
    window.matchMedia("(orientation: landscape) and (max-height: 540px)").matches
  );
}

function syncShowViewport() {
  const view = window.visualViewport;
  const width = Math.round(view?.width ?? window.innerWidth);
  const height = Math.round(view?.height ?? window.innerHeight);
  document.documentElement.style.setProperty("--show-width", `${width}px`);
  document.documentElement.style.setProperty("--show-height", `${height}px`);
}

async function requestPageFullscreen() {
  const root = document.documentElement as FsElement;
  if (fullscreenElement()) return;
  if (root.requestFullscreen) {
    await root.requestFullscreen();
    return;
  }
  await root.webkitRequestFullscreen?.();
}

async function exitPageFullscreen() {
  const doc = document as FsDocument;
  if (!fullscreenElement()) return;
  if (document.exitFullscreen) {
    await document.exitFullscreen();
    return;
  }
  await doc.webkitExitFullscreen?.();
}

function subscribeToCustomWishes() {
  return () => {};
}

function readSavedWishText() {
  return window.localStorage.getItem(CUSTOM_WISH_STORAGE_KEY) ?? "";
}

function readServerWishText() {
  return "";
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

function flightDuration(fromX: number, fromY: number, toX: number, toY: number) {
  return Math.max(320, Math.min(780, Math.hypot(toX - fromX, toY - fromY) * 0.9));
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
  const [landscape, setLandscape] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const landscapeFullscreenRef = useRef(false);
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
    const syncMode = () => {
      const nextLandscape = isLandscapeShow();
      setLandscape(nextLandscape);
      setFullscreen(Boolean(fullscreenElement()));
      syncShowViewport();
      if (!nextLandscape && landscapeFullscreenRef.current) {
        landscapeFullscreenRef.current = false;
        void exitPageFullscreen().catch(() => {});
      }
    };
    syncMode();
    window.addEventListener("resize", syncMode);
    window.addEventListener("orientationchange", syncMode);
    document.addEventListener("fullscreenchange", syncMode);
    document.addEventListener("webkitfullscreenchange", syncMode);
    return () => {
      window.removeEventListener("resize", syncMode);
      window.removeEventListener("orientationchange", syncMode);
      document.removeEventListener("fullscreenchange", syncMode);
      document.removeEventListener("webkitfullscreenchange", syncMode);
    };
  }, []);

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

    const shootingStars: ShootingStar[] = [];
    const nextWish = () => deckRef.current();
    const wishTimers: number[] = [];
    const followTimers: number[] = [];
    let fireworks: GrandFireworksEngine | null = null;
    let cancelled = false;
    let wishId = 0;
    let frame = 0;
    let width = 0;
    let height = 0;
    let clicks = 0;
    let shownLight: SeaLight = "night";

    function resize() {
      syncShowViewport();
      const view = window.visualViewport;
      const ratio = window.devicePixelRatio || 1;
      width = Math.round(view?.width ?? window.innerWidth);
      height = Math.round(view?.height ?? window.innerHeight);
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
    }

    function showWish(x: number, y: number) {
      setBursts((count) => count + 1);
      wishId += 1;
      const id = wishId;
      const text = nextWish();
      const left = Math.min(Math.max(x, 110), Math.max(110, width - 110));
      const short = height < 560;
      const wishY = short
        ? Math.min(Math.max(y + 52, height * 0.48), height - 64)
        : Math.min(Math.max(y + 168, height * 0.64), height - 156);
      setWishes([{ id, text, x: left, y: wishY, below: true }]);
      wishTimers.push(
        window.setTimeout(() => {
          setWishes((current) => current.filter((wish) => wish.id !== id));
        }, 2800),
      );
    }

    function launch(clientX: number, clientY: number) {
      if (!fireworks) return;
      const kind = resolveFireworkKind(kindRef.current, Math.random);
      const type = shellTypeForKind(kind);
      const colors = shellColorsForKind(kind, Math.random);
      const point = burstPoint(kind, clientX, clientY, width, height);
      const originX = point.x;
      const originY = Math.round(height * 0.5);
      const duration = flightDuration(originX, originY, point.x, point.y);
      const crowded = fireworks.getStats().rockets >= 4;
      const burst = shellBurst(kind, width, height, crowded);
      if (fireworks.getStats().rockets < MAX_ROCKETS) {
        fireworks.launchTo({
          x: originX,
          y: originY,
          targetX: point.x,
          targetY: point.y,
          duration,
          type,
          colors,
          lifeScale: burst.lifeScale,
          gravityScale: burst.gravityScale,
          density: burst.density,
          ...(burst.radius ? { radius: burst.radius, reachTime: burst.reachTime } : {}),
        });
      }
      followTimers.push(
        window.setTimeout(() => {
          showWish(point.x, point.y);
          if (kind === "double" && fireworks) {
            const side = Math.random() < 0.5 ? -1 : 1;
            const follow = shellBurst("chrysanthemum", width, height, crowded);
            followTimers.push(
              window.setTimeout(() => {
                fireworks?.placeburst({
                  x: point.x + side * (108 + Math.random() * 28),
                  y: Math.max(96, point.y - 28 - Math.random() * 18),
                  type: "grand_peony",
                  colors: shellColorsForKind("chrysanthemum", Math.random),
                  radius: Math.round((follow.radius ?? 160) * 0.78),
                  reachTime: 420,
                  lifeScale: 0.5,
                  gravityScale: 0.18,
                  density: follow.density,
                });
              }, 220),
            );
          }
        }, duration),
      );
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
      context.globalCompositeOperation = "destination-out";
      context.fillStyle = shownLight === "day" || shownLight === "glow" ? "rgba(0, 0, 0, 0.15)" : "rgba(0, 0, 0, 0.11)";
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "source-over";
      drawShootingStars(context, shootingStars, width, height * 0.62);
      frame = window.requestAnimationFrame(draw);
    }

    function onPointerDown(event: globalThis.PointerEvent) {
      if (editingRef.current) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(".wish-editor, .wish-edit-btn, .wish-share-btn, .wish-fullscreen-btn, .firework-kinds")
      ) {
        return;
      }
      if (isLandscapeShow() && !fullscreenElement()) {
        landscapeFullscreenRef.current = true;
        void requestPageFullscreen().catch(() => {
          landscapeFullscreenRef.current = false;
        });
      }
      launch(event.clientX, event.clientY);
    }

    function onShowModeChange() {
      const nextLandscape = isLandscapeShow();
      setLandscape(nextLandscape);
      setFullscreen(Boolean(fullscreenElement()));
      resize();
      if (!nextLandscape && landscapeFullscreenRef.current) {
        landscapeFullscreenRef.current = false;
        void exitPageFullscreen().catch(() => {});
      }
    }

    resize();
    setLandscape(isLandscapeShow());
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", onShowModeChange);
    window.visualViewport?.addEventListener("resize", resize);
    document.addEventListener("fullscreenchange", onShowModeChange);
    document.addEventListener("webkitfullscreenchange", onShowModeChange);
    window.addEventListener("pointerdown", onPointerDown);
    frame = window.requestAnimationFrame(draw);

    void import("grand-fireworks-js").then((loaded) => {
      if (cancelled) return;
      const GrandFireworks = loaded.default;
      fireworks = new GrandFireworks({
        mode: "fullscreen",
        placement: "overlay",
        background: false,
        zIndex: 1,
        autoStart: false,
        baseStyle: "cinematic",
        renderer: { preferred: "webgl2" },
        visuals: {
          trails: true,
          trailFade: 0.18,
          bloom: 1.36,
          burstVelocity: 0.76,
          pyroBurn: true,
          sphereBurst: false,
          explosionFlashes: true,
          rocketExhaust: true,
          sparkleChance: 0.22,
          starChance: 0.03,
          flashBangChance: 0,
          opacity: 1,
        },
        show: {
          palettes: "single",
          maxRockets: MAX_ROCKETS,
          maxParticles: 3200,
          openingSalvo: 0,
          launchInterval: 86_400_000,
        },
        performance: {
          preset: "high",
          adaptive: true,
          secondary: 1,
          dprCap: 1.25,
          pauseWhenOffscreen: false,
        },
        sound: { enabled: false },
      });
      fireworks.start();
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", onShowModeChange);
      window.visualViewport?.removeEventListener("resize", resize);
      document.removeEventListener("fullscreenchange", onShowModeChange);
      document.removeEventListener("webkitfullscreenchange", onShowModeChange);
      window.removeEventListener("pointerdown", onPointerDown);
      document.documentElement.style.removeProperty("--show-width");
      document.documentElement.style.removeProperty("--show-height");
      for (const timer of wishTimers) window.clearTimeout(timer);
      for (const timer of followTimers) window.clearTimeout(timer);
      fireworks?.destroy();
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

  function enterLandscapeFullscreen() {
    if (!isLandscapeShow()) return;
    landscapeFullscreenRef.current = true;
    void requestPageFullscreen().catch(() => {
      landscapeFullscreenRef.current = false;
    });
  }

  async function toggleFullscreen() {
    try {
      if (fullscreenElement()) {
        landscapeFullscreenRef.current = false;
        await exitPageFullscreen();
      } else {
        landscapeFullscreenRef.current = isLandscapeShow();
        await requestPageFullscreen();
      }
    } catch {
      landscapeFullscreenRef.current = false;
    }
    setFullscreen(Boolean(fullscreenElement()));
  }

  function startWithCustom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseCustomWishes(draft);
    if (parsed.length === 0) {
      setFormError("덕담을 한 줄 이상 적어 주세요.");
      return;
    }
    enterLandscapeFullscreen();
    applyHeading();
    window.localStorage.setItem(CUSTOM_WISH_STORAGE_KEY, parsed.join("\n"));
    setChosenWishes(parsed);
    setDraftOverride(parsed.join("\n"));
    setFormError("");
    setWishes([]);
    setEditing(false);
  }

  function startWithDefaults() {
    enterLandscapeFullscreen();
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
    <main className="fireworks-page" data-light={light} data-landscape={landscape ? "true" : "false"}>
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
          {landscape ? (
            <button
              type="button"
              className="wish-fullscreen-btn"
              onPointerDown={stopCanvas}
              onClick={() => void toggleFullscreen()}
            >
              {fullscreen ? "전체 화면 끄기" : "전체 화면"}
            </button>
          ) : null}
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
          data-below={wish.below}
          style={{ left: wish.x, top: wish.y }}
        >
          {wish.text}
        </p>
      ))}
    </main>
  );
}
