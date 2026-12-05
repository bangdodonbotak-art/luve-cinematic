import type { Act } from "./film";

/** The single typed schema for an Act (blueprint §11). film.ts
 *  implements this contract; manifest, llms generator, resolveHour,
 *  act-fsm and the hash router all read from it. Type-only. */
export type ActContract = Act;

export interface FilmManifestEntry {
  id: string;
  src: string;
  poster: string;
  duration: number;
  byteSize: number;
  codec: string;
  width: number;
  height: number;
  actIndex: number;
  /** present if and only if actIndex === 5 */
  "act-variant"?: "desktop" | "mobile";
  sha384: string;
}
