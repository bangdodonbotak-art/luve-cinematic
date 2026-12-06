"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  QUIZ_QUESTIONS,
  QUIZ_RESULTS,
  WA_URL,
  type HourId,
} from "@/lib/site-data";
import { useMotion } from "@/lib/motion-gate";
import Reveal from "./Reveal";
import Magnetic from "./MagneticButton";

// Find your hour — a REAL 3-question quiz, not a tab that changes a
// quote. Three questions, three answers, one result: your hour + the
// notes that lead it + a WhatsApp message that names your hour.
// The old version decided nothing (three tabs, a glow colour, a quote)
// and its MORNING read 07:00 — a one-hour hole in the core claim.
// Morning is 08:00 now.
export default function HourFinder() {
  const [answers, setAnswers] = useState<Partial<Record<string, HourId>>>({});
  const [step, setStep] = useState(0);
  const { allowed } = useMotion();

  const done = step >= QUIZ_QUESTIONS.length;
  const result: HourId | null = useMemo(() => {
    if (!done) return null;
    const votes: Record<HourId, number> = {
      midnight: 0,
      predawn: 0,
      morning: 0,
    };
    QUIZ_QUESTIONS.forEach((q) => {
      const a = answers[q.id];
      if (a) votes[a] += 1;
    });
    // Ties break toward Q1 (when you wear it matters most).
    const first = answers[QUIZ_QUESTIONS[0].id];
    const best = (Object.keys(votes) as HourId[]).sort(
      (a, b) => votes[b] - votes[a] || (a === first ? -1 : b === first ? 1 : 0),
    )[0];
    return best;
  }, [done, answers]);

  const hour = result ? QUIZ_RESULTS[result] : QUIZ_RESULTS.midnight;
  const dark = hour.dark;
  const question = QUIZ_QUESTIONS[Math.min(step, QUIZ_QUESTIONS.length - 1)];

  const pick = (hourId: HourId) => {
    setAnswers((prev) => ({ ...prev, [question.id]: hourId }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
  };

  return (
    <section
      id="hour"
      className="px-5 py-24 transition-colors duration-700 md:px-12"
      style={{ backgroundColor: hour.bg, color: dark ? "#f3eee3" : "#14110d" }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-[1fr_1fr] md:gap-20">
        <Reveal>
          <p className={`eyebrow ${dark ? "text-[#f3eee3]/60" : "text-[#6b5f4f]"}`}>
            Find your hour
          </p>
          <h2 className="display mt-4 text-[12vw] md:text-[5vw]">
            When do <em>you</em> spray?
          </h2>

          {!done ? (
            <div className="mt-10">
              <p
                className={`eyebrow ${dark ? "text-[#f3eee3]/60" : "text-[#6b5f4f]"}`}
              >
                Question {step + 1} of {QUIZ_QUESTIONS.length}
              </p>
              <p className="display mt-4 text-3xl italic leading-snug md:text-4xl">
                {question.question}
              </p>
              <div className="mt-8 flex flex-col gap-3">
                {question.options.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => pick(opt.hour)}
                    className={`flex min-h-14 items-center justify-between rounded-2xl border px-6 py-4 text-left text-[15px] font-medium transition-all duration-300 hover:-translate-y-0.5 ${
                      dark
                        ? "border-[#f3eee3]/25 text-[#f3eee3] hover:border-[#f3eee3]/60 hover:bg-[#f3eee3]/5"
                        : "border-[#14110d]/25 text-[#14110d] hover:border-[#14110d]/60 hover:bg-[#14110d]/5"
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span aria-hidden>→</span>
                  </button>
                ))}
              </div>
              <div className="mt-8 flex gap-2" aria-hidden>
                {QUIZ_QUESTIONS.map((q, i) => (
                  <span
                    key={q.id}
                    className={`h-1 flex-1 rounded-full ${
                      i < step
                        ? "bg-[#c9a227]"
                        : dark
                          ? "bg-[#f3eee3]/20"
                          : "bg-[#14110d]/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-10">
              {allowed ? (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="display text-3xl italic leading-snug md:text-4xl">
                    {hour.verdict}
                  </p>
                  <p
                    className={`mt-4 text-[15px] leading-relaxed ${
                      dark ? "text-[#f3eee3]/75" : "text-[#3f362c]"
                    }`}
                  >
                    {hour.line}
                  </p>
                  <p
                    className={`mt-3 text-[14px] leading-relaxed ${
                      dark ? "text-[#f3eee3]/65" : "text-[#3f362c]"
                    }`}
                  >
                    {hour.leads}
                  </p>
                  <p
                    className={`eyebrow mt-6 ${
                      dark ? "text-[#f3eee3]/60" : "text-[#6b5f4f]"
                    }`}
                  >
                    Your hour — {hour.name} · {hour.time}
                  </p>
                </motion.div>
              ) : (
                <>
                  <p className="display text-3xl italic leading-snug md:text-4xl">
                    {hour.verdict}
                  </p>
                  <p
                    className={`mt-4 text-[15px] leading-relaxed ${
                      dark ? "text-[#f3eee3]/75" : "text-[#3f362c]"
                    }`}
                  >
                    {hour.line}
                  </p>
                  <p
                    className={`mt-3 text-[14px] leading-relaxed ${
                      dark ? "text-[#f3eee3]/65" : "text-[#3f362c]"
                    }`}
                  >
                    {hour.leads}
                  </p>
                </>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Magnetic
                  href={`${WA_URL}?text=${encodeURIComponent(hour.waText)}`}
                  className="inline-flex min-h-14 items-center rounded-full bg-[#14110d] px-8 text-[13px] font-medium tracking-[0.14em] text-[#f3eee3] uppercase transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Message your hour ↗
                </Magnetic>
                <button
                  type="button"
                  onClick={reset}
                  className={`text-[12px] font-medium tracking-[0.14em] uppercase underline underline-offset-4 ${
                    dark ? "text-[#f3eee3]/70" : "text-[#14110d]/70"
                  }`}
                >
                  Retake the quiz
                </button>
              </div>
            </div>
          )}
        </Reveal>

        <Reveal delay={0.1}>
          <div className="relative p-6 md:p-8">
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-700"
              style={{
                background: `radial-gradient(circle at 50% 42%, ${hour.glow}, transparent 48%)`,
              }}
              aria-hidden
            />
            {allowed ? (
              <AnimatePresence mode="wait">
                <motion.img
                  key={hour.id}
                  src="/bottle-cutout-alpha.webp"
                  alt="LUVE Eau de Parfum — the bottle"
                  loading="lazy"
                  decoding="async"
                  className="relative aspect-[4/5] w-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                />
              </AnimatePresence>
            ) : (
              <img
                src="/bottle-cutout-alpha.webp"
                alt="LUVE Eau de Parfum — the bottle"
                loading="lazy"
                decoding="async"
                className="relative aspect-[4/5] w-full object-cover"
              />
            )}
            <p
              className={`eyebrow relative mt-5 ${
                dark ? "text-[#f3eee3]/80" : "text-[#14110d]/70"
              }`}
            >
              Eau de Parfum — 50 ml
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
