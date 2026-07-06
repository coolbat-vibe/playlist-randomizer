"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn, withBasePath } from "@/lib/utils";

type Drop = {
  x: number;
  y: number;
  r: number;
  vy: number;
  trailTimer: number;
  drift: number;
};

type Residue = {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
};

/**
 * Draw a single water bead on the glass: a translucent body with a soft edge,
 * a bright top-left specular highlight, and a faint bottom-right shadow rim so
 * it reads as a rounded lens of water sitting on the surface.
 */
function drawBead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  alpha: number,
) {
  const g = ctx.createRadialGradient(
    x - r * 0.3,
    y - r * 0.3,
    r * 0.1,
    x,
    y,
    r,
  );
  g.addColorStop(0, `rgba(255,255,255,${0.55 * alpha})`);
  g.addColorStop(0.6, `rgba(220,235,245,${0.16 * alpha})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // crisp specular highlight (top-left)
  ctx.fillStyle = `rgba(255,255,255,${0.7 * alpha})`;
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  // soft shadow rim (bottom-right) for volume
  ctx.fillStyle = `rgba(15,23,42,${0.1 * alpha})`;
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * A frosted-glass panel with animated raindrops sliding down it, evoking the
 * view of a rainy scene through a window. Layers (bottom → top):
 *   scenery image (blurred, dimmed) → CSS gradient fallback → frosted overlay
 *   (backdrop-blur, tinted toward the theme background) → raindrop canvas →
 *   children content.
 */
export function RainyGlass({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const drops: Drop[] = [];
    const residues: Residue[] = [];
    const MAX_RESIDUES = 260;

    const spawn = (initial = false) => {
      drops.push({
        x: Math.random() * width,
        y: initial ? Math.random() * height : -8,
        r: 3 + Math.random() * 5,
        vy: 0.4 + Math.random() * 1.5,
        trailTimer: Math.random() * 4,
        drift: 0,
      });
    };

    const initialCount = Math.max(8, Math.round(width / 65));
    for (let i = 0; i < initialCount; i++) spawn(true);

    let last = performance.now();
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;

      ctx.clearRect(0, 0, width, height);

      if (Math.random() < 0.04 * dt) spawn(false);

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        // occasional surface-tension stutter, like a drop pausing then slipping
        const stutter = Math.random() < 0.04 ? 0.25 : 1;
        d.y += d.vy * dt * stutter;
        d.drift += (Math.random() - 0.5) * 0.15 * dt;
        d.x += d.drift;
        d.drift *= 0.96;

        // leave behind small residual droplets — the wet trail of a sliding drop
        d.trailTimer -= dt;
        if (d.trailTimer <= 0) {
          d.trailTimer = 2 + Math.random() * 3;
          if (residues.length < MAX_RESIDUES) {
            residues.push({
              x: d.x + (Math.random() - 0.5) * 2,
              y: d.y - d.r * 0.6,
              r: 1 + Math.random() * 1.6,
              life: 0,
              maxLife: 90 + Math.random() * 160,
            });
          }
        }

        drawBead(ctx, d.x, d.y, d.r, 1);

        if (d.y - d.r > height) drops.splice(i, 1);
      }

      for (let i = residues.length - 1; i >= 0; i--) {
        const r = residues[i];
        r.life += dt;
        const t = r.life / r.maxLife;
        if (t >= 1) {
          residues.splice(i, 1);
          continue;
        }
        drawBead(ctx, r.x, r.y, r.r, (1 - t) * 0.8);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafRef.current);
      } else {
        running = true;
        last = performance.now();
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <div
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/30",
        className,
      )}
    >
      {/* gradient fallback scenery (shows through if the image fails to load) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-30 bg-[radial-gradient(circle_at_20%_25%,rgba(45,212,191,0.30),transparent_45%),radial-gradient(circle_at_80%_15%,rgba(56,189,248,0.26),transparent_50%),radial-gradient(circle_at_60%_85%,rgba(99,102,241,0.24),transparent_55%),linear-gradient(135deg,#0f172a,#134e4a_55%,#0b1220)]"
      />
      {/* scenery: the world outside the window, blurred and dimmed */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath("/hero-scenery.jpg")}
        alt=""
        aria-hidden="true"
        loading="eager"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
        className="pointer-events-none absolute inset-0 -z-20 size-full scale-110 object-cover opacity-70 blur-2xl brightness-75 contrast-110"
      />
      {/* frosted glass: blurs the scenery behind it and tints toward the theme */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-background/45 backdrop-blur-2xl backdrop-saturate-150"
      />
      {/* raindrops sitting on the glass */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 size-full"
      />
      {/* content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
