import { ACTS, WA_LINK, WA_PHONE_DISPLAY } from "@/lib/film";
import { FOOTER_LINE, HERO_LINE } from "@/lib/site-data";

/**
 * Full static fallback for prefers-reduced-motion: the six acts stack as
 * a normal editorial page (no pin, no parallax, no particles, no video —
 * poster + play button). Each block is <section id="act-N"> and wears its
 * final grade as a static background (.grade-static, v=1). The detail
 * layer is NOT mounted here; the HOLD button is hidden (nothing to freeze).
 * Full content is preserved: photos, headlines, text, notes, finder link,
 * WhatsApp CTA.
 */
export default function StaticFallback() {
  return (
    <div className="static-root bg-ink text-bone">
      <header className="flex items-center justify-between px-5 py-5 text-[11px] uppercase tracking-[0.32em] text-bone/70 md:px-10">
        <span>
          <b className="font-medium text-bone">LUVE</b> · Eau de Parfum
        </span>
        <span className="text-ember">00:00 — 08:00</span>
      </header>

      <main>
        {ACTS.map((a, i) => (
          <section
            key={a.id}
            id={`act-${i}`}
            className="grade-static border-t border-bone/10 px-5 py-16 md:px-10 md:py-24"
            data-grade={a.id}
            style={{
              backgroundColor: `color-mix(in oklch, ${a.grade.bg} 20%, transparent)`,
              backgroundImage: `radial-gradient(ellipse at 50% 50%, color-mix(in oklch, ${a.grade.glow} 20%, transparent) 0%, transparent 70%)`,
            }}
          >
            <p className="text-[11px] uppercase tracking-[0.32em] text-bone/70">
              <span className="font-medium text-ember">Scene {a.scene}</span>
              {"  "}·{"  "}
              {a.time} · {a.notesLabel}
            </p>
            {i === 0 ? (
              // Wordmark as <p>, not a heading: the film's Act 0 already
              // owns the page's single top-level heading (both roots are
              // in the DOM; the static root is display:none unless
              // reduced motion is on).
              <p className="mt-6 font-display text-[clamp(72px,14vw,160px)] leading-[0.9] font-light tracking-[0.14em] [text-indent:0.14em]">
                LUVE
              </p>
            ) : (
              <h2 className="mt-6 font-display text-[clamp(52px,10vw,140px)] leading-[0.9] font-light">
                {a.title}
              </h2>
            )}
            <p className="mt-5 max-w-[640px] font-display text-[clamp(21px,2.6vw,32px)] leading-snug font-light italic">
              {i === 0 ? HERO_LINE : a.sceneCopy}
            </p>
            {/* M3: Act 0's `line` IS the hero line — rendering it again
                would duplicate "Eight hours in ninety seconds…" verbatim. */}
            {i !== 0 && (
              <p className="mt-4 font-display text-[clamp(18px,2vw,24px)] font-light italic text-bone/90">
                {a.line}
              </p>
            )}
            <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-bone/70">
              {a.notes.join("  ·  ")}
            </p>
            {/* M3: Act 0's epitaph ("One spray. Four worlds. Ninety
                seconds.") restates the notes line above + the hero line —
                skip it so neither reads twice. */}
            {i !== 0 && (
              <p className="mt-3 text-[11px] uppercase tracking-[0.3em] text-bone/50">
                {a.epitaph.join(" ")}
              </p>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={a.poster}
              alt={
                i === 5
                  ? "Still life of the LUVE bottle — Act 5, The Bottle"
                  : `Film still — ${a.title}, ${a.time}`
              }
              loading="lazy"
              className="mt-10 h-auto w-full max-w-[880px]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/bottle-cutout.webp"
              alt="Bottle of LUVE Eau de Parfum"
              loading="lazy"
              className="mx-auto mt-10 h-[30svh] w-auto object-contain"
              style={{
                transform: `translate(${a.bottle.x * 0.45}vw, ${a.bottle.y}vh) rotate(${a.bottle.rot}deg) scale(${a.bottle.scale * 0.6})`,
              }}
            />
            {i === 5 && (
              <div className="mt-10 text-center">
                <a
                  href={WA_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase"
                >
                  Chat on WhatsApp ↗
                </a>
                <p className="mt-4 text-[11px] tracking-[0.3em] text-bone/60 uppercase">
                  {WA_PHONE_DISPLAY} · A sample, not a store
                </p>
              </div>
            )}
          </section>
        ))}

        <section className="border-t border-bone/10 px-5 py-16 text-center md:px-10 md:py-24">
          <h2 className="font-display text-[clamp(32px,5vw,56px)] leading-tight font-light">
            Find Your Hour
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] font-display text-[18px] font-light italic text-bone/85">
            Three questions. One hour on your skin. Ask about the sample on
            WhatsApp.
          </p>
          <a
            href="#find-your-hour"
            className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full border border-bone/30 px-9 text-[13px] font-medium tracking-[0.22em] text-bone uppercase"
          >
            Find your hour
          </a>
        </section>
      </main>

      <footer className="border-t border-bone/10 px-5 py-10 text-center text-[11px] uppercase tracking-[0.3em] text-bone/50 md:px-10">
        {FOOTER_LINE}
      </footer>
    </div>
  );
}
