// @polsia:user-owned — brand identity. Edit freely. `site.ts` re-exports
// siteName/siteDescription; `manifest.ts` + `opengraph-image.tsx` read `brandVisual`.

export const siteName = '훅다발';
export const siteDescription = '한 편의 전문성을 매달 쓸 수 있는 숏폼 콘텐츠로 만듭니다';

// Public contact address. Shown in the footer and used as the recipient of the
// email fallback when the online submission endpoint is unavailable. Change
// this one constant to switch the address across the whole site.
export const contactEmail = 'hookdabal.official@gmail.com';

// PWA + social-share colors. HEX only (the oklch() tokens in globals.css aren't
// readable here) — set to match your brand seed.
export const brandVisual = {
  /** PWA browser-UI / status-bar color. */
  themeColor: '#68751f',
  /** PWA splash + install background. */
  backgroundColor: '#f8f9f0',
  /** Social-share (OG/Twitter) image. */
  og: {
    background: '#1b1e16',
    foreground: '#f8f9f0',
    /** Second line under the site name; '' hides it. */
    tagline: '한 편의 전문성을 매달 쓸 수 있는 숏폼 콘텐츠로 만듭니다',
  },
} as const;
