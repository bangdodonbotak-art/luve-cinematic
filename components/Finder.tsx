"use client";

import { useState } from "react";
import {
  FINDER_ACT_NAME,
  FINDER_QUESTIONS,
  finderWhatsAppLink,
  resolveHour,
} from "@/lib/site-data";
import { announcer } from "@/lib/keyboard-nav";

/**
 * S3 — Find Your Hour. One question per screen, three answers as large
 * text rows with hairline dividers (editorial menu, not cards).
 * Result: hour + act + prefilled WhatsApp deep link. Keyboard: ↑/↓ move,
 * Enter selects, Escape goes back one question.
 */
export default function Finder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [focusIdx, setFocusIdx] = useState(0);
  const [done, setDone] = useState(false);

  const result = done ? resolveHour([answers[0], answers[1], answers[2]] as [string, string, string]) : null;

  const choose = (opt: string) => {
    const next = [...answers];
    next[step] = opt;
    setAnswers(next);
    if (step < 2) {
      setStep(step + 1);
      setFocusIdx(0);
    } else {
      setDone(true);
      const r = resolveHour([next[0], next[1], next[2]] as [string, string, string]);
      announcer.announce(`Your hour is ${r.hour} — ${FINDER_ACT_NAME[r.act]}`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const opts = FINDER_QUESTIONS[step].options;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusIdx((i) => Math.min(opts.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusIdx((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(opts[focusIdx]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (step > 0) {
        setStep(step - 1);
        setFocusIdx(0);
      }
    }
  };

  return (
    <section
      id="find-your-hour"
      aria-label="Find your hour"
      data-finder-panel
      className="flex min-h-[100svh] items-center justify-center bg-ink px-6 py-24 text-bone"
    >
      <div
        data-finder-step
        className="w-full max-w-[640px] border border-bone/20 px-6 py-12 md:px-12"
        onKeyDown={onKeyDown}
      >
        {!done ? (
          <>
            <p className="text-[11px] uppercase tracking-[0.32em] text-bone/60">
              {step + 1} / 3
            </p>
            <p className="mt-8 font-display text-[clamp(56px,9vw,80px)] leading-none font-light text-ember" aria-hidden="true">
              ?
            </p>
            <h2 className="mt-4 font-display text-[clamp(28px,4vw,44px)] leading-tight font-light">
              {FINDER_QUESTIONS[step].q}
            </h2>
            <ul className="mt-10" role="listbox" aria-label={FINDER_QUESTIONS[step].q}>
              {FINDER_QUESTIONS[step].options.map((opt, i) => (
                <li key={opt} className="border-t border-bone/15 last:border-b">
                  <button
                    type="button"
                    role="option"
                    aria-selected={focusIdx === i}
                    onClick={() => choose(opt)}
                    onMouseEnter={() => setFocusIdx(i)}
                    className={`flex min-h-[56px] w-full items-center justify-between py-4 text-left font-display text-[clamp(20px,2.6vw,28px)] font-light transition-colors ${
                      focusIdx === i ? "text-ember" : "text-bone/85"
                    }`}
                  >
                    <span>{opt}</span>
                    <span aria-hidden="true" className="text-[13px] text-bone/40">→</span>
                  </button>
                </li>
              ))}
            </ul>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="mt-8 text-[11px] uppercase tracking-[0.24em] text-bone/60 underline underline-offset-4"
              >
                ← Back
              </button>
            )}
          </>
        ) : (
          result && (
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.32em] text-bone/60">Your hour</p>
              <p className="mt-4 font-display text-[clamp(64px,12vw,110px)] leading-none font-light text-ember">
                {result.hour}
              </p>
              <h2 className="mt-4 font-display text-[clamp(30px,4.5vw,48px)] leading-tight font-light">
                {FINDER_ACT_NAME[result.act]}
              </h2>
              <p className="mx-auto mt-4 max-w-[420px] font-display text-[18px] font-light italic text-bone/85">
                {result.act === "FRUITY" && "The first fifteen minutes are all light."}
                {result.act === "FLORAL" && "Then it blooms — soft, white, unafraid."}
                {result.act === "WOODY" && "By hour four, it has weight."}
                {result.act === "AMBER" && "At hour eight, it refuses to leave."}
              </p>
              <a
                href={finderWhatsAppLink(result.act, result.hour)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase transition-transform duration-300 hover:scale-[1.04]"
              >
                Ask about the sample ↗
              </a>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setStep(0);
                    setAnswers([]);
                    setDone(false);
                    setFocusIdx(0);
                  }}
                  className="mt-6 text-[11px] uppercase tracking-[0.24em] text-bone/60 underline underline-offset-4"
                >
                  Start over
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}
