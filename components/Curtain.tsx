"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import gsap from "gsap";

export interface CurtainHandle {
  close: (onDone: () => void) => void;
  open: (onDone: () => void) => void;
  reset: () => void;
}

/**
 * One curtain component, prop mode 'loader' | 'act'. The loader instance
 * is one-shot (unmounts after opening); the act instance is reused every
 * transition and reset to closed at IDLE. Same visual language (ember/bone,
 * expo.inOut, 1s) — not the same DOM element.
 */
const Curtain = forwardRef<CurtainHandle, { mode: "loader" | "act" }>(
  function Curtain({ mode }, ref) {
    const elRef = useRef<HTMLDivElement>(null);
    const tweenRef = useRef<gsap.core.Tween | null>(null);

    useImperativeHandle(ref, () => ({
      close(onDone) {
        const el = elRef.current;
        if (!el) return onDone();
        tweenRef.current?.kill();
        tweenRef.current = gsap.fromTo(
          el,
          { scaleY: 0, transformOrigin: "top" },
          { scaleY: 1, duration: 0.5, ease: "expo.inOut", onComplete: onDone },
        );
      },
      open(onDone) {
        const el = elRef.current;
        if (!el) return onDone();
        tweenRef.current?.kill();
        tweenRef.current = gsap.to(el, {
          scaleY: 0,
          transformOrigin: "bottom",
          duration: 0.5,
          ease: "expo.inOut",
          onComplete: onDone,
        });
      },
      reset() {
        tweenRef.current?.kill();
        if (elRef.current) gsap.set(elRef.current, { scaleY: 0 });
      },
    }));

    return (
      <div
        ref={elRef}
        data-curtain={mode}
        className="pointer-events-none absolute inset-0 z-[7] bg-ember"
        style={{ transform: "scaleY(0)" }}
        aria-hidden="true"
      />
    );
  },
);

export default Curtain;
