"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { isTetSeason } from "@/lib/tet";

interface Blossom {
  x: number;
  y: number;
  size: number;
  speed: number;
  drift: number;
  phase: number;
  rot: number;
  rotSpeed: number;
  alpha: number;
  kind: "mai" | "dao" | "petal";
  color: string;
}

const MAX_BLOSSOMS = 46;
const MAI_COLORS = ["#FACC15", "#FDE047", "#FBBF24"];
const DAO_COLORS = ["#FB7185", "#FDA4AF", "#F472B6"];

function createBlossom(width: number, height: number, startAbove = false): Blossom {
  const roll = Math.random();
  const kind: Blossom["kind"] = roll < 0.42 ? "mai" : roll < 0.84 ? "dao" : "petal";
  const isMai = kind === "mai" || (kind === "petal" && Math.random() < 0.5);
  const palette = isMai ? MAI_COLORS : DAO_COLORS;
  const depth = Math.random() ** 1.3;

  return {
    x: Math.random() * width,
    y: startAbove ? -24 - Math.random() * height * 0.18 : Math.random() * height,
    size: kind === "petal" ? 3.5 + depth * 3 : 4.5 + depth * 4.5,
    speed: 0.4 + depth * 0.9,
    drift: 0.4 + Math.random() * 0.8,
    phase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.028,
    alpha: 0.42 + depth * 0.42,
    kind,
    color: palette[Math.floor(Math.random() * palette.length)],
  };
}

function drawFivePetalFlower(
  ctx: CanvasRenderingContext2D,
  r: number,
  petalColor: string,
  centerColor: string
) {
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const px = Math.cos(angle) * r * 0.62;
    const py = Math.sin(angle) * r * 0.62;
    ctx.beginPath();
    ctx.ellipse(px, py, r * 0.48, r * 0.34, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Lightweight canvas falling apricot (hoa mai) & peach (hoa đào) blossoms
 * shown during the Tết season. Disabled on `/watch` and respects reduced motion.
 */
export default function TetBlossoms() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [enabled] = useState(
    () =>
      typeof window !== "undefined" &&
      isTetSeason() &&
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
    let blossoms: Blossom[] = [];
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

      const target = Math.min(MAX_BLOSSOMS, Math.max(18, Math.round(width / 32)));
      if (blossoms.length > target) blossoms = blossoms.slice(0, target);
      while (blossoms.length < target) blossoms.push(createBlossom(width, height));
    };

    const draw = (ts: number) => {
      const dt = lastTs ? Math.min((ts - lastTs) / 16.67, 3) : 1;
      lastTs = ts;
      ctx.clearRect(0, 0, width, height);

      for (const b of blossoms) {
        b.phase += 0.015 * dt;
        b.y += b.speed * dt;
        b.x += Math.sin(b.phase) * b.drift * 0.55 * dt;
        b.rot += b.rotSpeed * dt;

        if (b.y > height + 24) Object.assign(b, createBlossom(width, height, true));
        if (b.x > width + 24) b.x = -24;
        else if (b.x < -24) b.x = width + 24;

        ctx.save();
        ctx.globalAlpha = b.alpha;
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);

        if (b.kind === "petal") {
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, b.size, b.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (b.kind === "mai") {
          drawFivePetalFlower(ctx, b.size, b.color, "#EA580C");
        } else {
          drawFivePetalFlower(ctx, b.size, b.color, "#FDE047");
        }
        ctx.restore();
      }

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
