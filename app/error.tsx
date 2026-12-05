"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-ink px-6 text-center text-bone">
      <p className="font-display text-[clamp(20px,2.6vw,28px)] font-light italic">
        Something interrupted the film.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-9 inline-flex min-h-[52px] items-center justify-center rounded-full bg-ember px-9 text-[13px] font-medium tracking-[0.22em] text-ink uppercase"
      >
        Try again
      </button>
    </main>
  );
}
