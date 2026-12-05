/** Single audio store (blueprint §6.1). Loader, header mute and linger
 *  all read/write this one object — no duplicated audio state. */
export interface AudioState {
  choice: "sound" | "silent" | null;
  muted: boolean;
  ducked: boolean;
  preDuckVolume: number | null;
}

export const audioStore: AudioState & {
  setChoice(c: "sound" | "silent"): void;
  setMuted(b: boolean): void;
  setDucked(b: boolean, currentVolume?: number): void;
} = {
  choice: null,
  muted: false,
  ducked: false,
  preDuckVolume: null,
  setChoice(c) {
    audioStore.choice = c;
  },
  setMuted(b) {
    audioStore.muted = b;
  },
  setDucked(b, currentVolume) {
    if (b) {
      // Duck RELATIVE to the active volume; muted (0) is a no-op.
      if (typeof currentVolume === "number" && currentVolume > 0) {
        audioStore.preDuckVolume = currentVolume;
        audioStore.ducked = true;
      }
    } else {
      audioStore.ducked = false;
      audioStore.preDuckVolume = null;
    }
  },
};

/** Effective music volume: 0.6 base, ×0.25 relative while ducked. */
export function effectiveVolume(): number {
  if (audioStore.choice !== "sound" || audioStore.muted) return 0;
  if (audioStore.ducked) return (audioStore.preDuckVolume ?? 0.6) * 0.25;
  return 0.6;
}
