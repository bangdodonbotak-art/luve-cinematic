"use client";

import { useMotion } from "@/lib/motion-gate";

// Aurora beams — second moving-background layer, pure CSS (no WebGL,
// no new dependency). Three large soft light fields drift across the whole
// page behind the content (z-[4], below the shader canvas z-[5]).
// mix-blend-mode: screen — it can only ever LIGHTEN, so it never fights
// text: on dark sections it reads as golden light pools; on cream it
// reads as a gentle bright wash drifting across. Drift is slow (21–33s
// per sweep) so the page feels alive without ever flashing or rushing.
// Gate: unmounts when the motion gate closes (Pause / prefers-reduced-
// motion / tab hidden) — the same gate as the shader. ?gl=0 does NOT
// kill it (it is CSS, not GL); the Pause button and reduced-motion do.

export default function AuroraBeams() {
  const { allowed } = useMotion();
  if (!allowed) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="aurora-beams"
      className="pointer-events-none fixed inset-0 z-[4] overflow-hidden mix-blend-screen"
    >
      <div className="aurora-beam aurora-beam-1" />
      <div className="aurora-beam aurora-beam-2" />
      <div className="aurora-beam aurora-beam-3" />
    </div>
  );
}
