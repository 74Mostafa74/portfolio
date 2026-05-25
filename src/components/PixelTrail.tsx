"use client";
import { useRef, useEffect } from "react";
import gsap from "gsap";

const GRID = 12;           // pixel cell size (px)
const ACCENT = "#e2502b";  // orange accent
const FADE_DELAY = 0.08;   // seconds before fading starts
const FADE_DUR = 1.8;      // fade-out duration

interface Px { x: number; y: number; alpha: number }

export default function PixelTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const parent = canvas.parentElement as HTMLElement;

    const sync = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.offsetWidth * dpr;
      canvas.height = parent.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sync();

    const pixels: Px[] = [];
    let lastKey = "";
    let ticking = false;

    const draw = () => {
      ctx.clearRect(0, 0, parent.offsetWidth, parent.offsetHeight);
      for (let i = pixels.length - 1; i >= 0; i--) {
        if (pixels[i].alpha < 0.008) { pixels.splice(i, 1); continue; }
        ctx.globalAlpha = pixels[i].alpha;
        ctx.fillStyle = ACCENT;
        ctx.fillRect(pixels[i].x + 1, pixels[i].y + 1, GRID - 2, GRID - 2);
      }
      ctx.globalAlpha = 1;
      if (pixels.length === 0) {
        ticking = false;
        gsap.ticker.remove(draw);
      }
    };

    const onMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      const gx = Math.floor((e.clientX - rect.left) / GRID) * GRID;
      const gy = Math.floor((e.clientY - rect.top) / GRID) * GRID;
      const key = `${gx}/${gy}`;
      if (key === lastKey) return;
      lastKey = key;

      const offsets = [
        { dx: 0, dy: 0 },
        { dx: GRID * (Math.random() < 0.5 ? -1 : 1), dy: GRID * (Math.random() < 0.5 ? -1 : 1) },
      ];
      for (const { dx, dy } of offsets) {
        const px: Px = { x: gx + dx, y: gy + dy, alpha: 1 };
        pixels.push(px);
        gsap.to(px, { alpha: 0, duration: FADE_DUR, delay: FADE_DELAY, ease: "power2.out",
          overwrite: false });
      }

      if (!ticking) {
        ticking = true;
        gsap.ticker.add(draw);
      }
    };

    const onLeave = () => { lastKey = ""; };

    parent.addEventListener("mousemove", onMove);
    parent.addEventListener("mouseleave", onLeave);

    return () => {
      parent.removeEventListener("mousemove", onMove);
      parent.removeEventListener("mouseleave", onLeave);
      gsap.ticker.remove(draw);
      pixels.forEach(p => gsap.killTweensOf(p));
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}
