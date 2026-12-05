import { NextResponse } from "next/server";
import { SCRIPT_HASHES } from "@/lib/csp-hashes";

/**
 * CSP from generated hashes (lib/csp-hashes.ts, written by
 * scripts/ensure-csp-hashes.mjs + scripts/compute-csp-hashes.mjs).
 * Two-pass build: pass 1 ships placeholder hashes, pass 2 ships the
 * real ones. If the hash lists are empty, the policy omits hash sources
 * (pass-1 only — never shipped).
 *
 * Development: hash CSP is skipped — dev inline scripts change on every
 * edit and can never match the production hashes. Production only.
 */
export function proxy() {
  if (process.env.NODE_ENV !== "production") return NextResponse.next();
  const scriptSrc = ["'self'", ...SCRIPT_HASHES.map((h) => `'${h}'`)].join(" ");
  // style-src: 'self' + 'unsafe-inline' ONLY — no hashes. The film writes
  // inline `style` attributes everywhere (React style props, GSAP), and
  // CSP hashes do NOT apply to style attributes; worse, the browser
  // IGNORES 'unsafe-inline' whenever a hash is present in the same list,
  // so mixing the two blocks every inline style. Inline <style> blocks
  // are still hash-generated + verified (verify-csp-hashes.mjs), they are
  // simply covered by 'unsafe-inline' at runtime. Script-src stays
  // hash-only (no unsafe-inline).
  const styleSrc = ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"].join(" ");
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc} https://fonts.googleapis.com`,
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://wa.me",
    "frame-ancestors 'none'",
  ].join("; ");

  const res = NextResponse.next();
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.svg|favicon.ico).*)"],
};
