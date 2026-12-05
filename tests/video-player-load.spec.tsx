// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import VideoPlayer from "@/components/VideoPlayer";

/**
 * C1 — the preload="none" + wait-for-canplay deadlock: the video never
 * fetched, so `canplay` never fired and `play()` was unreachable.
 * Regression: activating the element MUST force a fetch (v.load), the
 * idle pool element (src null) MUST NOT show a ghost play button, and
 * Retry MUST reload the still-mounted <video>.
 *
 * Rendered with react-dom directly (no @testing-library/dom in this
 * repo — only @testing-library/react is installed).
 */
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

const PROPS = {
  src: "/film/luve_video_03.mp4",
  poster: "/posters/luve_video_03.jpg",
  alt: "Film still — LUVE, 00:00",
  mounted: true,
} as const;

const mounted: { root: Root; container: HTMLDivElement }[] = [];

function renderPlayer(props: React.ComponentProps<typeof VideoPlayer>) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => {
    root.render(<VideoPlayer {...props} />);
  });
  mounted.push({ root, container });
  return container;
}

function clickButton(container: HTMLDivElement, name: RegExp) {
  const btn = Array.from(container.querySelectorAll("button")).find((b) =>
    name.test(b.textContent ?? ""),
  );
  expect(btn).toBeTruthy();
  act(() => {
    btn!.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

describe("VideoPlayer — C1 load deadlock", () => {
  let loadSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers();
    loadSpy = vi
      .spyOn(window.HTMLVideoElement.prototype, "load")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    for (const m of mounted.splice(0)) {
      act(() => {
        m.root.unmount();
      });
      m.container.remove();
    }
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("forces a fetch (v.load) when the element is activated", () => {
    const c = renderPlayer({ ...PROPS, shouldPlay: true });
    expect(loadSpy).toHaveBeenCalled();
    expect(c.querySelector("video")?.getAttribute("preload")).toBe("auto");
  });

  it("does not fetch before activation (shouldPlay false)", () => {
    const c = renderPlayer({ ...PROPS, shouldPlay: false });
    expect(loadSpy).not.toHaveBeenCalled();
    expect(c.querySelector("video")?.getAttribute("preload")).toBe(
      "metadata",
    );
  });

  it("shows no play button for the idle pool element (src null)", () => {
    const c = renderPlayer({
      src: null,
      poster: PROPS.poster,
      alt: PROPS.alt,
      shouldPlay: false,
      mounted: true,
    });
    expect(
      Array.from(c.querySelectorAll("button")).some((b) =>
        /play/i.test(b.getAttribute("aria-label") ?? ""),
      ),
    ).toBe(false);
    expect(c.querySelector("video")).not.toBeNull();
  });

  it("stalls after 3s without canplay, then falls back after 3s more", () => {
    const c = renderPlayer({ ...PROPS, shouldPlay: true });
    expect(c.textContent).not.toContain("Loading…");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(c.textContent).toContain("Loading…");
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(
      Array.from(c.querySelectorAll("button")).some((b) =>
        /retry video/i.test(b.textContent ?? ""),
      ),
    ).toBe(true);
    // The video element stays mounted under the fallback poster.
    expect(c.querySelector("video")).not.toBeNull();
  });

  it("Retry reloads the video (not a no-op on an unmounted element)", () => {
    const c = renderPlayer({ ...PROPS, shouldPlay: true });
    // Two separate advances: effects must flush between the two timers
    // (the stalled → fallback timer is set by an effect on the stalled
    // state) — one 6000ms jump would skip it inside a single act().
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    const callsBefore = loadSpy.mock.calls.length;
    clickButton(c, /retry video/i);
    expect(loadSpy.mock.calls.length).toBeGreaterThan(callsBefore);
    expect(
      Array.from(c.querySelectorAll("button")).some((b) =>
        /retry video/i.test(b.textContent ?? ""),
      ),
    ).toBe(false);
  });
});
