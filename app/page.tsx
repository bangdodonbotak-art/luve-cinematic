import Experience from "@/components/Experience";
import StaticFallback from "@/components/StaticFallback";
import NotesMovements from "@/components/NotesMovements";
import Finder from "@/components/Finder";
import DawnFinale from "@/components/DawnFinale";
import { ACTS } from "@/lib/film";
import { FOOTER_LINE, WA_LINK_BASE } from "@/lib/site-data";

export default function Home() {
  return (
    <main id="main">
      <Experience />
      <StaticFallback />
      <NotesMovements />
      <Finder />
      <DawnFinale />
      <footer className="border-t border-[#262626] bg-ink px-6 py-10 text-bone md:px-10">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-8 text-[11px] uppercase tracking-[0.24em] md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-[13px] font-medium tracking-[0.32em] text-bone">LUVE</p>
            <p className="mt-2 text-bone/60 normal-case tracking-normal">
              Eau de Parfum — {FOOTER_LINE.replace(/^LUVE — /, "")}
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-2">
            {ACTS.map((a) => (
              <a key={a.id} href={`#${a.slug}`} className="text-bone/60 transition-colors hover:text-ember">
                {a.time} — {a.title}
              </a>
            ))}
            <a href="#find-your-hour" className="text-bone/60 transition-colors hover:text-ember">
              Find Your Hour
            </a>
            <a href="/llms.txt" className="text-bone/60 transition-colors hover:text-ember">
              llms.txt
            </a>
          </nav>
          <div className="text-bone/50">
            <p>Film &amp; photography: LUVE.</p>
            <p className="mt-2">Music: LUVE.</p>
            <p className="mt-2">Sample, not a store.</p>
            <p className="mt-4">
              <a href={WA_LINK_BASE} target="_blank" rel="noopener noreferrer" className="text-ember">
                WhatsApp ↗
              </a>
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
