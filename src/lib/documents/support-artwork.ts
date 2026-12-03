/** Shared print policy for decorative artwork in customer supporting documents. */
export const SUPPORT_ARTWORK_POLICY = {
  heightMm: 100,
  shortGuideHeightMm: 150,
  opacity: 0.55,
  fadeEndPercent: 42,
} as const;

export function supportArtworkCssVariables(): string {
  return `:root{--lh-footer-art-height:${SUPPORT_ARTWORK_POLICY.heightMm}mm;--lh-short-guide-art-height:${SUPPORT_ARTWORK_POLICY.shortGuideHeightMm}mm;--lh-footer-art-opacity:${SUPPORT_ARTWORK_POLICY.opacity};--lh-footer-art-fade-end:${SUPPORT_ARTWORK_POLICY.fadeEndPercent}%;}`;
}
