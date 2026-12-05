import { NextResponse } from "next/server";
import { SCRIPT_HASHES, STYLE_HASHES } from "@/lib/csp-hashes";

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
  // style-src: hash-only (the 2 inline <style> blocks are hashed +
  // verified by verify-csp-hashes.mjs). Inline `style` ATTRIBUTES
  // (React style props, GSAP) cannot be hashed, so they are allowed by
  // the SEPARATE directive style-src-attr 'unsafe-inline' (blueprint §8
  // Revisi 14) — a separate directive, so its 'unsafe-inline' is NOT
  // ignored the way it would be inside the style-src list itself.
  // Script-src stays hash-only (no unsafe-inline).
  const styleSrc = ["'self'", ...STYLE_HASHES.map((h) => `'${h}'`), "https://fonts.googleapis.com"].join(" ");
  const csp = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    `style-src ${styleSrc}`,
    `style-src-attr 'self' 'unsafe-inline'`,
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
