// @polsia:user-owned — extra <head> rendered by the framework layout (null by default).
// Add <meta>/<link> here (verification, preconnect) — React hoists them. For scripts use
// next/script with the passed `nonce` (CSP-safe). Edit freely.

// Static hosting (GitHub Pages) cannot send per-request headers, so mirror the
// important parts of the production CSP in a <meta> tag. Inline scripts are
// allowed because Next's static export hydrates from inline RSC payloads and
// the theme provider sets the theme with an inline script.
const STATIC_CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://formsubmit.co",
  "media-src 'self'",
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

export function HeadContent({ nonce }: { nonce?: string }) {
  void nonce;
  if (process.env.NODE_ENV !== 'production') {
    return null;
  }
  return <meta httpEquiv="Content-Security-Policy" content={STATIC_CSP} />;
}
