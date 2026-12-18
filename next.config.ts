import type { NextConfig } from "next";

// Security headers on every response (SECURITY_REVIEW.md F3). The content policy is the
// no-nonce form from Next's own guide (node_modules/next/dist/docs/01-app/02-guides/
// content-security-policy.md), so pages stay static. What redline loads, and why each source is
// allowed:
// - scripts and styles: its own bundle, plus the inline bootstrap Next writes into each page and
//   the inline styles React sets (the wordmark's letter delays). Development also needs eval.
// - 'wasm-unsafe-eval': text recognition runs WebAssembly (lib/intake/ocr.ts).
// - workers: pdf.js and tesseract.js run in workers from its own origin or a blob URL.
// - connect: only its own origin. The browser never calls Supabase or OpenRouter directly; the
//   server does, and Vercel Analytics posts to /_vercel/insights on the same origin.
// - images: its own, plus data: and blob: (pdf.js and recognition draw pages to canvases).
const isDev = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // No upgrade-insecure-requests: Vercel already sends every request to https (and HSTS), and the
  // directive breaks a local production build served over http.
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // The older way to refuse being framed, for browsers that predate frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // redline never uses these. Choosing a file needs none of them.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
