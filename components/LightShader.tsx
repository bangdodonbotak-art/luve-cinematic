"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/lib/motion-gate";
import { getScrollProgress } from "@/lib/scroll-progress";

// Raw WebGL light shader — no three.js, no new dependency.
// One fullscreen quad: warm light blobs that visibly BREATHE (25–40s
// cycles — the old 299s/785s cycles were measured as 0% pixels changed
// in 8s) + animated film grain + vignette, blended over the page with
// mix-blend-mode: overlay so it reads as light falling across the room,
// never as a layer covering text. Rendered at 0.5x resolution, DPR <= 1.5.
// A u_mouse uniform lets the light drift ±0.05 with the pointer
// (pointer:fine only).
//
// Gates (all mandatory):
// - `?gl=0` kills it entirely — checked BEFORE mounting (no stray frames).
// - The motion gate closes it (paused / prefers-reduced-motion → hidden).
// - Tab hidden / scrolled past <main> cancels the rAF loop entirely
//   (the old loop kept spinning an empty rAF after Pause).
// - Context creation / shader compile failure hides it silently.
// - Never throws, never blocks first paint (all GL work is post-hydration).
//
// Deviation, documented: the brief says "fixed behind content (z-0)".
// That is impossible here — every section has an opaque background (the
// light ramp IS the section backgrounds), so a z-0 canvas would be fully
// covered and invisible. The canvas sits at z-[5] with overlay blend
// instead: below nav (z-50) / dial (z-40) / grain (z-70), and the blend
// only ever lightens dark areas or darkens edges — it cannot cover text.

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform float u_day; // 0 = night, 1 = morning
uniform vec2 u_mouse; // -1..1, pointer drift
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv - 0.5;
  p.x *= u_res.x / u_res.y;
  p += u_mouse * 0.05;
  float t = u_time;
  // Three blobs, breathing on 25-40s cycles (visible inside one breath).
  vec2 c1 = vec2(sin(t * 0.20) * 0.30, cos(t * 0.16) * 0.16);
  vec2 c2 = vec2(cos(t * 0.22 + 2.0) * 0.36, sin(t * 0.18 + 1.0) * 0.20);
  vec2 c3 = vec2(sin(t * 0.25 + 4.0) * 0.24, cos(t * 0.15 + 3.0) * 0.13);
  float b = 0.0;
  b += 0.80 * exp(-dot(p - c1, p - c1) * 4.0);
  b += 0.60 * exp(-dot(p - c2, p - c2) * 5.0);
  b += 0.45 * exp(-dot(p - c3, p - c3) * 6.0);
  // Blob colour: cool blue night -> warm amber morning.
  vec3 nightCol = vec3(0.38, 0.48, 0.66);
  vec3 dayCol = vec3(0.88, 0.64, 0.30);
  vec3 blobCol = mix(nightCol, dayCol, u_day);
  // Vignette (darkens edges; works under overlay blend).
  float vig = smoothstep(0.95, 0.25, length(p));
  // Animated grain, visible now (±0.06).
  float grain = (hash(gl_FragCoord.xy + fract(t) * 100.0) - 0.5) * 0.12;
  // 0.5 is neutral under overlay blend: blobs lighten, vignette darkens.
  vec3 col = vec3(0.5) + blobCol * b * 0.5;
  col *= mix(0.80, 1.0, vig);
  col += grain;
  gl_FragColor = vec4(col, 1.0);
}
`;

export default function LightShader() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { allowed } = useMotion();
  const allowedRef = useRef(allowed);
  // ?gl=0 checked BEFORE mounting — the old effect-based check let the
  // shader draw 2 stray frames before dying.
  const [killed] = useState(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("gl") === "0",
  );
  const [glOk, setGlOk] = useState(true);

  useEffect(() => {
    allowedRef.current = allowed;
  }, [allowed]);

  useEffect(() => {
    if (killed || !glOk) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext("webgl", {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: "low-power",
        }) as WebGLRenderingContext | null) ||
        (canvas.getContext("experimental-webgl", {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
        }) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }
    if (!gl) {
      setGlOk(false);
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl!.createShader(type);
      if (!s) return null;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(s);
        return null;
      }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setGlOk(false);
      return;
    }
    const prog = gl.createProgram();
    if (!prog) {
      setGlOk(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setGlOk(false);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uDay = gl.getUniformLocation(prog, "u_day");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.5;
      const w = Math.max(1, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(1, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl!.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    // Pointer drift (fine pointers only) — stored, read in the frame loop.
    const mouse = { x: 0, y: 0 };
    const finePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches;
    const onPointer = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (finePointer) window.addEventListener("pointermove", onPointer, { passive: true });

    // Loop lifecycle: the rAF loop CANCELS itself when inactive (paused,
    // hidden, or scrolled past <main>) and restarts via kick() when
    // conditions allow again. No empty spinning.
    let raf = 0;
    let running = false;
    let inView = true;
    let lastOpacity = -1;
    const start = performance.now();

    const active = () => allowedRef.current && !document.hidden && inView;

    const frame = (now: number) => {
      if (!active()) {
        running = false;
        if (lastOpacity !== 0) {
          canvas.style.opacity = "0";
          lastOpacity = 0;
        }
        return; // do not schedule another frame
      }
      raf = requestAnimationFrame(frame);
      const t = (now - start) / 1000;
      const day = getScrollProgress();
      // ~0.55 over the night, ~0.28 over the morning (cream).
      const op = 0.55 - day * 0.27;
      if (Math.abs(op - lastOpacity) > 0.01) {
        canvas.style.opacity = op.toFixed(2);
        lastOpacity = op;
      }
      gl!.uniform2f(uRes, canvas.width, canvas.height);
      gl!.uniform1f(uTime, t);
      gl!.uniform1f(uDay, day);
      gl!.uniform2f(uMouse, mouse.x, mouse.y);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    };

    const kick = () => {
      if (!running && active()) {
        running = true;
        raf = requestAnimationFrame(frame);
      }
    };

    // <main> observed with NO rootMargin: at the footer, main is fully
    // out of view, so the loop stops (the old 200px margin kept it alive).
    let io: IntersectionObserver | null = null;
    const main = document.getElementById("main");
    if (main && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0].isIntersecting;
          if (inView) kick();
        },
        { rootMargin: "0px" },
      );
      io.observe(main);
    }
    const onVis = () => {
      if (!document.hidden) kick();
    };
    document.addEventListener("visibilitychange", onVis);
    kick();

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      running = false;
      setGlOk(false);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      cancelAnimationFrame(raf);
      running = false;
      window.removeEventListener("resize", resize);
      if (finePointer) window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("webglcontextlost", onLost);
      io?.disconnect();
      try {
        gl!.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        /* ignore */
      }
    };
    // Re-run when the gate re-opens (allowed flips) so kick() restarts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [killed, glOk, allowed]);

  if (killed || !glOk) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="light-shader"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full mix-blend-overlay"
      style={{ opacity: 0 }}
    />
  );
}
