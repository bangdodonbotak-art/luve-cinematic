import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-ink px-6 text-center text-bone">
      <p className="font-display text-[clamp(64px,12vw,140px)] leading-none font-light">404</p>
      <p className="mt-6 font-display text-[clamp(20px,2.6vw,28px)] font-light italic">
        This hour doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="mt-9 inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase"
      >
        Back to the film
      </Link>
    </main>
  );
}
