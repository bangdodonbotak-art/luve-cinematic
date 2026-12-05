import { WA_LINK, WA_PHONE_DISPLAY } from "@/lib/film";
import { advisorHours, labelPersonalisation } from "@/lib/site-data";

/**
 * S4 — Dawn / The Bottle. The ONLY full-bleed light band (bone #EDE8E0):
 * morning after eight hours. Largest bottle, advisor WhatsApp CTA.
 * No price, no size. M2: ONE bottle only — the still-life backdrop used to
 * stack its own bottle almost exactly under this cutout (ghost double +
 * doubled "LUVE" wordmark), so it is gone; the sharp cutout is the bottle.
 */
export default function DawnFinale() {
  return (
    <section
      id="dawn"
      aria-label="Dawn — take it with you"
      data-dawn-band
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-bone px-6 py-24 text-center text-ink"
    >
      <div className="relative z-[1] flex flex-col items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/bottle-cutout.webp"
          alt="Bottle of LUVE Eau de Parfum"
          className="h-[38svh] w-auto object-contain md:h-[48svh]"
          loading="lazy"
        />
        <h2 className="mt-10 font-display text-[clamp(44px,8vw,96px)] leading-[0.95] font-light italic">
          Take it with you.
        </h2>
        <p className="mt-5 max-w-[520px] font-display text-[clamp(18px,2.2vw,24px)] leading-snug font-light italic">
          Morning — the bottle, the light, eight hours later.
        </p>
        <a
          href={WA_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase transition-transform duration-300 hover:scale-[1.04]"
        >
          Ask an advisor ↗
        </a>
        <p className="mt-4 text-[13px] text-ink/70">Not sure yet? Just ask.</p>
        {advisorHours && (
          <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-ink/60">
            Advisor replies {advisorHours}
          </p>
        )}
        {labelPersonalisation && (
          <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-ink/60">
            Your name and hour, on the label
          </p>
        )}
        <p className="mt-6 text-[11px] uppercase tracking-[0.3em] text-ink/50">
          {WA_PHONE_DISPLAY} · A sample, not a store
        </p>
      </div>
    </section>
  );
}
