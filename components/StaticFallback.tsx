import { ACTS, WA_LINK } from "@/lib/film";

/**
 * Full static fallback: shown when prefers-reduced-motion is on, or when
 * JavaScript is disabled (see <noscript> in layout). Every act is a normal
 * section, the bottle photo is static, videos become poster images, the
 * timeline becomes an anchor nav. No pin, no parallax, no particles.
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
        {/* hero */}
        <section className="px-5 pt-10 pb-16 text-center md:px-10 md:pt-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/bottle-cutout.webp"
            alt="LUVE Eau de Parfum bottle — amber glass, gold collar, black faceted cap"
            className="mx-auto h-auto w-full max-w-[560px]"
          />
          <p className="mt-8 font-display text-[clamp(72px,14vw,160px)] leading-[0.9] font-light tracking-[0.14em] text-bone [text-indent:0.14em]">
            LUVE
          </p>
          <p className="mx-auto mt-5 max-w-[640px] font-display text-[clamp(21px,2.6vw,32px)] leading-snug font-light italic">
            Eight hours on your skin.
            <br />
            One moment in theirs.
          </p>
          <p className="mt-4 text-[11px] uppercase tracking-[0.42em] text-bone/60">
            One spray <span className="text-ember">·</span> Four worlds
          </p>
          <nav
            aria-label="Scenes"
            className="mx-auto mt-10 flex max-w-[720px] flex-wrap justify-center gap-x-6 gap-y-2 text-[11px] uppercase tracking-[0.24em]"
          >
            {ACTS.map((a, i) => (
              <a
                key={a.id}
                href={`#scene-${a.id}`}
                className="min-h-[44px] py-3 text-bone/70 transition-colors hover:text-ember"
              >
                <span className="text-ember">{a.time}</span> {a.title}
              </a>
            ))}
          </nav>
        </section>

        {/* acts */}
        {ACTS.slice(1).map((a, idx) => {
          const i = idx + 1;
          return (
            <section
              key={a.id}
              id={`scene-${a.id}`}
              className="border-t border-bone/10 px-5 py-16 md:px-10 md:py-24"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={a.poster}
                alt=""
                loading="lazy"
                className="h-auto w-full max-w-[880px]"
              />
              {i === 5 ? (
                <>
                  <h2 className="mt-10 font-display text-[clamp(40px,7vw,88px)] leading-[0.95] font-light italic">
                    Take it with you.
                  </h2>
                  <p className="mt-4 max-w-[560px] font-display text-[clamp(18px,2vw,24px)] font-light italic text-bone/90">
                    {a.line}
                  </p>
                  <a
                    href={WA_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase"
                  >
                    Chat on WhatsApp ↗
                  </a>
                  <p className="mt-4 text-[11px] tracking-[0.3em] text-bone/60 uppercase">
                    +62 813-1456-5000 · A sample, not a store
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-10 text-[11px] uppercase tracking-[0.32em] text-bone/70">
                    <span className="font-medium text-ember">
                      Scene {a.scene}
                    </span>
                    {"  "}·{"  "}
                    {a.time} · {a.notesLabel}
                  </p>
                  <h2 className="mt-3 font-display text-[clamp(52px,10vw,140px)] leading-[0.9] font-light">
                    {a.title}
                  </h2>
                  <p className="mt-4 font-display text-[clamp(19px,2.2vw,28px)] font-light italic text-bone/90">
                    {a.line}
                  </p>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.3em] text-bone/70">
                    {a.notes.join("  ·  ")}
                  </p>
                </>
              )}
            </section>
          );
        })}
      </main>

      <footer className="border-t border-bone/10 px-5 py-10 text-center text-[11px] uppercase tracking-[0.3em] text-bone/50 md:px-10">
        LUVE — Eight hours on your skin. One moment in theirs.
      </footer>
    </div>
  );
}
