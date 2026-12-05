"use client";

import { useEffect, useRef } from "react";
import type { ParticleMode } from "@/lib/film";
import { subscribeGrade } from "@/lib/grade-transition";

/** Module-level grade setter for the particle canvas (blueprint §6.2).
 *  Registered via subscribeGrade on mount; never reads gradeState directly. */
let gradeValue = 1;
export function setGrade(v: number): void {
  gradeValue = Math.max(0, Math.min(1, v));
}

interface Props {
  mode: ParticleMode;
  /** target speed multiplier — Particles lerps toward it (linger slows to ~0.06) */
  speedRef: React.RefObject<number>;
  active: boolean;
}

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  s: number;
  a: number;
  ph: number;
}

export default function Particles({ mode, speedRef, active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef(mode);
  const activeRef = useRef(active);
  // Latest-value refs sync in an effect, never during render.
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const unsubGrade = subscribeGrade(setGrade);
    // Pause the loop offscreen; honour the anim gate via `active`.
    const visibleRef = { current: true };
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const N = window.innerWidth < 768 ? 55 : 110;
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const spawn = (anywhere: boolean): P => ({
      x: rnd(0, w || 1200),
      y: anywhere ? rnd(0, h || 800) : -10,
      vx: rnd(-0.15, 0.15),
      vy: rnd(-0.3, 0.3),
      s: rnd(0.8, 2.6),
      a: rnd(0.25, 0.85),
      ph: rnd(0, Math.PI * 2),
    });
    const ps: P[] = Array.from({ length: N }, () => spawn(true));

    let speed = 1;
    let t = 0;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!activeRef.current || document.hidden || !visibleRef.current) return;
      const target = speedRef.current ?? 1;
      speed += (target - speed) * 0.045;
      t += 0.016 * Math.max(speed, 0.05);
      ctx.clearRect(0, 0, w, h);
      const m = modeRef.current;

      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (m === "rain") {
          p.vy = 7.5;
          p.vx = 1.4;
          p.x += p.vx * speed;
          p.y += p.vy * speed;
          if (p.y > h + 20 || p.x > w + 20) {
            p.x = rnd(-40, w * 0.7);
            p.y = rnd(-40, -10);
          }
          ctx.strokeStyle = `rgba(127,178,229,${(p.a * 0.7).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 3, p.y - 14);
          ctx.stroke();
          continue;
        }

        let vy = p.vy;
        let vx = p.vx;
        let tw = 1;
        let color = "232,160,32"; // ember gold
        if (m === "spark") {
          vy = -0.32;
          vx = Math.sin(t + p.ph) * 0.25;
          tw = 0.55 + 0.45 * Math.sin(t * 2.4 + p.ph * 3);
        } else if (m === "dust") {
          vy = -0.09;
          vx = Math.sin(t * 0.7 + p.ph) * 0.12;
          color = "237,232,224";
          tw = 0.7 + 0.3 * Math.sin(t * 1.4 + p.ph);
        } else if (m === "petal") {
          vy = 0.42;
          vx = Math.sin(t * 1.6 + p.ph) * 0.55;
          color = "245,230,224";
          tw = 0.6 + 0.4 * Math.sin(t * 1.8 + p.ph);
        } else if (m === "ember") {
          vy = -0.55;
          vx = Math.sin(t * 2 + p.ph) * 0.2;
          color = "232,130,30";
          tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + p.ph * 2));
        } else {
          // gold
          vy = -0.13;
          vx = Math.sin(t * 0.8 + p.ph) * 0.1;
          tw = 0.55 + 0.45 * Math.sin(t * 1.1 + p.ph * 2);
        }
        p.x += vx * speed;
        p.y += vy * speed;
        if (p.y < -12) {
          p.y = h + 10;
          p.x = rnd(0, w);
        } else if (p.y > h + 12) {
          p.y = -10;
          p.x = rnd(0, w);
        }
        if (p.x < -12) p.x = w + 10;
        if (p.x > w + 12) p.x = -10;

        // Grade tints particle colour slightly (0 = night, 1 = dawn).
        const g = gradeValue;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.a * tw * (0.75 + 0.25 * g)));
        ctx.fillStyle = `rgb(${color})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      unsubGrade();
      io.disconnect();
    };
  }, [speedRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    />
  );
}
