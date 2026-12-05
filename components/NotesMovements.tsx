import { NOTES_MOVEMENTS } from "@/lib/site-data";

/**
 * S2 — The Notes, in Three Movements. Server Component, zero client JS.
 * Three full-screen movements with DIFFERENT rhythms (not a card grid):
 * TOP — text left, frame right, brightest; HEART — centred text over a
 * full-bleed frame with scrim, ivory-blush; BASE — text right, frame left,
 * darkest. All note names are full HTML (SEO + AI crawlers).
 */
export default function NotesMovements() {
  return (
    <section id="notes" aria-label="The notes" className="bg-ink text-bone">
      {NOTES_MOVEMENTS.map((m, i) => (
        <article
          key={m.id}
          data-act-text
          className={`relative flex min-h-[100svh] flex-col justify-center gap-10 px-6 py-24 md:px-10 ${
            i === 0
              ? "md:flex-row md:items-center"
              : i === 1
                ? "items-center text-center"
                : "md:flex-row-reverse md:items-center"
          }`}
          style={
            i === 1
              ? { background: "linear-gradient(180deg, #141210 0%, #1d1713 100%)" }
              : i === 2
                ? { background: "#0a0a0b" }
                : { background: "#121110" }
          }
        >
          {i === 1 && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.frame}
                alt={m.frameAlt}
                loading="lazy"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
              />
              <div className="pointer-events-none absolute inset-0 bg-ink/55" aria-hidden="true" />
            </>
          )}
          <div className={`relative z-[1] max-w-[560px] ${i === 1 ? "mx-auto" : ""}`}>
            {/* M4: the giant movement numerals were bone/15 — near-invisible,
                worst on HEART over its full-bleed frame. bone/40 keeps them
                decorative but actually readable. */}
            <p className="font-display text-[clamp(64px,10vw,120px)] leading-none font-light text-bone/40" aria-hidden="true">
              {m.number}
            </p>
            <p className="mt-2 text-[11px] uppercase tracking-[0.32em] text-ember">
              Movement {m.number}
            </p>
            <h2 className="mt-3 font-display text-[clamp(44px,7vw,84px)] leading-[0.95] font-light tracking-[0.02em]">
              {m.name}
            </h2>
            <p className="mt-6 font-display text-[clamp(19px,2.2vw,26px)] leading-snug font-light italic text-bone/90">
              {m.prose}
            </p>
            <div className="mt-6 flex flex-wrap gap-2" aria-label="Good to know">
              {m.chips.map((c) => (
                <span
                  key={c}
                  className="rounded-full border border-bone/25 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-bone/80"
                >
                  {c}
                </span>
              ))}
            </div>
            <ul className="mt-10 border-t border-bone/15">
              {m.notes.map((n) => (
                <li
                  key={n}
                  className="flex items-baseline justify-between border-b border-bone/10 py-3 font-display text-[clamp(20px,2.4vw,28px)] font-light"
                >
                  <span>{n}</span>
                  <span className="text-[11px] uppercase tracking-[0.3em] text-bone/40">{m.name}</span>
                </li>
              ))}
            </ul>
          </div>
          {i !== 1 && (
            <figure className="relative z-[1] w-full max-w-[560px] md:w-[46%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.frame} alt={m.frameAlt} loading="lazy" className="h-auto w-full object-cover" />
            </figure>
          )}
        </article>
      ))}
    </section>
  );
}
