"use client";

import { useEffect, useState } from "react";
import { announcer } from "@/lib/keyboard-nav";

/**
 * ONE live region for the whole site (user-triggered announcements only)
 * plus ONE separate non-live status element for scroll-driven updates.
 */
export default function A11yAnnouncer() {
  const [liveMsg, setLiveMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const unsub = announcer.subscribe((msg) => {
      setLiveMsg(msg);
    });
    const onStatus = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") setStatusMsg(detail);
    };
    window.addEventListener("luve:status", onStatus);
    return () => {
      unsub();
      window.removeEventListener("luve:status", onStatus);
    };
  }, []);

  // Flush queued messages one per frame after commit.
  useEffect(() => {
    if (announcer.pending() === 0) return;
    const raf = requestAnimationFrame(() => announcer.flush());
    return () => cancelAnimationFrame(raf);
  }, [liveMsg]);

  return (
    <>
      <div aria-live="polite" role="status" className="sr-only">
        {liveMsg}
      </div>
      <div className="sr-only" data-status>
        {statusMsg}
      </div>
    </>
  );
}

/** Update the non-live scroll status element (never announced). */
export function setScrollStatus(msg: string): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("luve:status", { detail: msg }));
  }
}
