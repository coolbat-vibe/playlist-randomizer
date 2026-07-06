"use client";

import { useEffect, useRef } from "react";

import { useTheme } from "next-themes";

import { withBasePath } from "@/lib/utils";
import { useReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { usePageTheme } from "@/lib/theme/page-theme-context";
import { usePlaybackStore } from "@/store/playback-store";

type Bead = {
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

type RainStreak = {
  x: number;
  y: number;
  len: number;
  vy: number;
  alpha: number;
};

/**
 * Draw a water bead: translucent body, top-left specular highlight, bottom-right
 * shadow rim — reads as a rounded lens of water on glass.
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
  g.addColorStop(0, `rgba(255,255,255,${0.5 * alpha})`);
  g.addColorStop(0.6, `rgba(210,230,245,${0.15 * alpha})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255,255,255,${0.65 * alpha})`;
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(15,23,42,${0.1 * alpha})`;
  ctx.beginPath();
  ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function RainyGlassScene() {
  const rainCanvasRef = useRef<HTMLCanvasElement>(null);
  const beadCanvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const { theme, setTheme } = useTheme();
  const reducedMotion = useReducedMotion();

  // Playback-reactive ambient intensity. Read by the tick loop via ref so the
  // RAF cycle never re-renders React; smoothed toward the target each frame.
  const intensityRef = useRef(0);
  const intensityTargetRef = useRef(0);
  const isPlaying = usePlaybackStore((state) => state.isPlaying);

  // Decision 4.1: rainy-glass forces a dark color scheme (ocean/forest ok, light
  // disallowed) so the scene reads as a night/rain view rather than washing out.
  useEffect(() => {
    if (theme === "light") {
      setTheme("dark");
    }
  }, [theme, setTheme]);

  // Slide the rain intensity target with playback state. 0 = paused, 1 = playing.
  useEffect(() => {
    intensityTargetRef.current = isPlaying ? 1 : 0;
  }, [isPlaying]);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const rainCanvas = rainCanvasRef.current;
    const beadCanvas = beadCanvasRef.current;
    if (!rainCanvas || !beadCanvas) return;

    const rainCtx = rainCanvas.getContext("2d");
    const beadCtx = beadCanvas.getContext("2d");
    if (!rainCtx || !beadCtx) return;

    let width = 0;
    let height = 0;
    let beadArea = 0; // height at which beads are drawn (upper viewport)

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      beadArea = Math.min(height * 0.62, 640); // beads concentrated near hero focus

      for (const c of [rainCanvas, beadCanvas]) {
        c.width = Math.max(1, Math.floor(width * dpr));
        c.height = Math.max(1, Math.floor(height * dpr));
        c.style.width = `${width}px`;
        c.style.height = `${height}px`;
      }
      rainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      beadCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const beads: Bead[] = [];
    const residues: Residue[] = [];
    const streaks: RainStreak[] = [];
    const MAX_RESIDUES = 240;
    const MAX_STREAKS = Math.min(160, Math.round(width / 8));

    const spawnBead = (initial = false) => {
      beads.push({
        x: Math.random() * width,
        y: initial ? Math.random() * beadArea : -8,
        r: 3 + Math.random() * 5,
        vy: 0.4 + Math.random() * 1.4,
        trailTimer: Math.random() * 4,
        drift: 0,
      });
    };

    const spawnStreak = (initial = false) => {
      streaks.push({
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20,
        len: 12 + Math.random() * 26,
        vy: 9 + Math.random() * 9,
        alpha: 0.12 + Math.random() * 0.22,
      });
    };

    const beadCount = Math.max(10, Math.round(beadArea / 28));
    for (let i = 0; i < beadCount; i++) spawnBead(true);
    for (let i = 0; i < MAX_STREAKS; i++) spawnStreak(true);

    let last = performance.now();
    let running = true;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - last) / 16.67, 3);
      last = now;

      // Smooth the playback intensity toward its target. ~200ms ease.
      const intensity = intensityRef.current;
      const target = intensityTargetRef.current;
      if (Math.abs(intensity - target) > 0.001) {
        intensityRef.current = intensity + (target - intensity) * 0.08 * dt;
      } else {
        intensityRef.current = target;
      }
      const k = intensityRef.current;

      // Playback-derived multipliers (k=0 paused, k=1 playing).
      const streakSpeedMul = 0.9 + k * 0.25; // 0.90 .. 1.15
      const streakAlphaMul = 0.85 + k * 0.25; // 0.85 .. 1.10
      const beadSpawnProb = 0.025 + k * 0.035; // 0.025 .. 0.060
      const beadSpawnProbPerFrame = beadSpawnProb * dt;

      // --- rain streaks (window-side rain, fast vertical lines) ---
      rainCtx.clearRect(0, 0, width, height);
      rainCtx.lineCap = "round";
      rainCtx.lineWidth = 1;
      for (const s of streaks) {
        s.y += s.vy * streakSpeedMul * dt;
        if (s.y - s.len > height) {
          s.y = -s.len;
          s.x = Math.random() * width;
        }
        const grad = rainCtx.createLinearGradient(s.x, s.y, s.x, s.y + s.len);
        grad.addColorStop(0, "rgba(200,225,240,0)");
        grad.addColorStop(1, `rgba(200,225,240,${s.alpha * streakAlphaMul})`);
        rainCtx.strokeStyle = grad;
        rainCtx.beginPath();
        rainCtx.moveTo(s.x, s.y);
        rainCtx.lineTo(s.x, s.y + s.len);
        rainCtx.stroke();
      }

      // --- beads on the glass (slow sliding + residue trails) ---
      beadCtx.clearRect(0, 0, width, height);
      if (Math.random() < beadSpawnProbPerFrame) spawnBead(false);

      for (let i = beads.length - 1; i >= 0; i--) {
        const d = beads[i];
        const stutter = Math.random() < 0.04 ? 0.25 : 1;
        d.y += d.vy * dt * stutter;
        d.drift += (Math.random() - 0.5) * 0.15 * dt;
        d.x += d.drift;
        d.drift *= 0.96;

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

        drawBead(beadCtx, d.x, d.y, d.r, 1);

        if (d.y - d.r > beadArea) beads.splice(i, 1);
      }

      for (let i = residues.length - 1; i >= 0; i--) {
        const r = residues[i];
        r.life += dt;
        const t = r.life / r.maxLife;
        if (t >= 1) {
          residues.splice(i, 1);
          continue;
        }
        drawBead(beadCtx, r.x, r.y, r.r, (1 - t) * 0.8);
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
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* gradient fallback scenery (night rain tones) */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(45,212,191,0.25),transparent_42%),radial-gradient(circle_at_82%_16%,rgba(56,189,248,0.22),transparent_48%),radial-gradient(circle_at_55%_88%,rgba(99,102,241,0.20),transparent_52%),linear-gradient(160deg,#0b1220,#0f2a2a_52%,#070b14)]" />
      {/* scenery: the world outside, blurred + dimmed but still visible */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath("/hero-scenery.jpg")}
        alt=""
        loading="eager"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="absolute inset-0 size-full scale-110 object-cover opacity-95 brightness-[1] contrast-105 saturate-110"
      />
      {/* distant city lights breathing through rain + fog — four radial glows
          (warm streetlight, cool neon, warm-white cluster, faint violet) on
          detuned periods so they never sync. Reads as lights flickering far
          behind the window. Scoped to rainy-glass via the .rainy-distant-light
          class in globals.css. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="rainy-distant-light rainy-light-1 absolute inset-0" />
        <div className="rainy-distant-light rainy-light-2 absolute inset-0" />
        <div className="rainy-distant-light rainy-light-3 absolute inset-0" />
        <div className="rainy-distant-light rainy-light-4 absolute inset-0" />
      </div>
      {/* rain streaks — falling rain behind the glass */}
      <canvas ref={rainCanvasRef} className="absolute inset-0 size-full opacity-70" />
      {/* frosted glass: subtle tint + slight blur — scenery stays mostly sharp */}
      <div className="absolute inset-0 bg-slate-950/15 backdrop-blur-[2px] backdrop-saturate-125" />
      {/* glass edge highlight: bright top-left + dark bottom-right rim = reads as glass */}
      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.12)_0%,transparent_30%,transparent_70%,rgba(0,0,0,0.25)_100%)]" />
      {/* beads on the glass surface */}
      <canvas ref={beadCanvasRef} className="absolute inset-0 size-full" />
    </div>
  );
}

/**
 * Renders the full-page ambient background for the current page theme.
 * Sits fixed behind all content (z-0); content layers must use z-10+.
 */
export function PageThemeBackground() {
  const { pageTheme } = usePageTheme();

  if (pageTheme === "rainy-glass") {
    return <RainyGlassScene />;
  }

  // `none` (or any unimplemented theme) → no ambient background; the page's
  // existing CSS background shows through.
  return null;
}
