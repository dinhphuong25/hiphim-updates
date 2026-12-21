"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { isChristmasSeason } from "@/lib/christmas";

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
  glyph: boolean;
}

const MAX_FLAKES = 160;

function createFlake(width: number, height: number, startAbove = false): Flake {
  // depth 0 = far (small, slow, faint) → 1 = near (big, fast, bright)
  const depth = Math.random() ** 1.6;
  const glyph = Math.random() < 0.06;
  return {
    x: Math.random() * width,
    y: startAbove ? -20 - Math.random() * height * 0.2 : Math.random() * height,
    r: glyph ? 5 + depth * 5 : 0.7 + depth * 2.8,
    speed: 0.3 + depth * 1.25,
    drift: 0.25 + depth * 0.9,
    phase: Math.random() * Math.PI * 2,
    alpha: glyph ? 0.3 + depth * 0.3 : 0.28 + depth * 0.6,
    glyph,
  };
}

/**
 * Lightweight canvas snowfall shown only during the Christmas season.
 * Non-interactive, honours prefers-reduced-motion and pauses in background tabs.
 */
export default function ChristmasSnow() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled] = useState(
    () =>
      typeof window !== "undefined" &&
      isChristmasSeason() &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const active = enabled && !pathname?.startsWith("/watch");

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frameId = 0;
    let lastTs = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = Math.min(MAX_FLAKES, Math.round(width / 9));
      if (flakes.length > target) flakes = flakes.slice(0, target);
      while (flakes.length < target) flakes.push(createFlake(width, height));
    };

    const draw = (ts: number) => {
      const dt = lastTs ? Math.min((ts - lastTs) / 16.67, 3) : 1;
      lastTs = ts;
      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += 0.01 * dt;
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase) * f.drift * 0.5 * dt;

        if (f.y > height + 20) Object.assign(f, createFlake(width, height, true));
        if (f.x > width + 20) f.x = -20;
        else if (f.x < -20) f.x = width + 20;

        ctx.globalAlpha = f.alpha;
        if (f.glyph) {
          ctx.font = `${f.r * 2}px sans-serif`;
          ctx.fillStyle = "#dbeafe";
          ctx.fillText("❄", f.x, f.y);
        } else {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      frameId = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      cancelAnimationFrame(frameId);
      if (document.visibilityState === "visible") {
        lastTs = 0;
        frameId = requestAnimationFrame(draw);
      }
    };

    resize();
    frameId = requestAnimationFrame(draw);
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[45] pointer-events-none select-none"
    />
  );
}
