/** Keyboard navigation (pattern #49). Pure helpers + announcer queue. */

export const KEYBOARD_HINT =
  "← → change act · Enter open · Esc back · Space hold · M pause motion";

/** Announcer queue: one message per flush, in order, never dropped. */
export class AnnouncerQueue {
  private queue: string[] = [];
  private listeners = new Set<(msg: string) => void>();

  announce(msg: string): void {
    this.queue.push(msg);
    this.flush();
  }

  subscribe(cb: (msg: string) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  /** Flush one message per call, from a useEffect after commit. */
  flush(): void {
    const msg = this.queue.shift();
    if (msg === undefined) return;
    this.listeners.forEach((cb) => cb(msg));
  }

  pending(): number {
    return this.queue.length;
  }
}

export const announcer = new AnnouncerQueue();

export function actAnnouncement(index: number, total: number): string {
  const names = ["SPRAY", "FRUITY", "FLORAL", "WOODY", "AMBER & MUSK", "THE BOTTLE"];
  const times = ["00:00", "00:15", "01:00", "04:00", "08:00", "08:00+"];
  return `Act ${index + 1} of ${total}: ${times[index]} — ${names[index]}`;
}
