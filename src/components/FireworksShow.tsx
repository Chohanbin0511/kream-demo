"use client";

import { useEffect, useRef, useState } from "react";
import { createWishDeck } from "@/lib/newyear-wishes";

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

function pickColor(): string {
  return COLORS[Math.floor(Math.random() * COLORS.length)] ?? "#ffd166";
}

export default function FireworksShow({ name }: { name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [bursts, setBursts] = useState(0);
  const [wishes, setWishes] = useState<WishPop[]>([]);

  useEffect(() => {
    const surface = canvasRef.current;
    if (!surface) return;
    const drawing = surface.getContext("2d");
    if (!drawing) return;
    const canvas = surface;
    const context = drawing;

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];
    const nextWish = createWishDeck();
    const wishTimers: number[] = [];
    let wishId = 0;
    let frame = 0;
    let width = 0;
    let height = 0;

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
      setWishes((current) => [...current.slice(-3), { id, text, x: left, y }]);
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
    }

    function drawStars() {
      context.fillStyle = "rgba(247, 241, 227, 0.7)";
      for (let index = 0; index < 70; index += 1) {
        const x = (((index * 97) % 1000) / 1000) * width;
        const y = (((index * 53) % 1000) / 1000) * height * 0.72;
        context.fillRect(x, y, index % 5 === 0 ? 2 : 1, index % 5 === 0 ? 2 : 1);
      }
    }

    function draw() {
      context.fillStyle = "rgba(7, 12, 28, 0.28)";
      context.fillRect(0, 0, width, height);
      drawStars();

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

    function onPointerDown(event: PointerEvent) {
      launch(event.clientX, event.clientY);
    }

    resize();
    context.fillStyle = "#070c1c";
    context.fillRect(0, 0, width, height);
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

  return (
    <main className="fireworks-page">
      <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />
      <div className="fireworks-copy">
        <p className="fireworks-kicker">새해 인사</p>
        {name === "" ? null : <p className="fireworks-name">{name}</p>}
        <h1>새해 복 많이 받으세요</h1>
        <p>화면을 누르면 폭죽이 올라가요.</p>
        <p className="fireworks-count" aria-live="polite">
          {bursts === 0 ? "아직 터진 폭죽이 없어요." : `폭죽 ${bursts}번`}
        </p>
      </div>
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
