export const ui = {
  color: { canvas: '#F5F4F8', surface: '#FFFFFF', ink: '#211A2D', secondary: '#71687E', subtle: '#958A9F', purple: '#7435E8', lavender: '#EEE7F8', line: '#E8E3EE', success: '#28674B', successFill: '#EAF5EE', warning: '#83551C', warningFill: '#FBF1DD', error: '#A43D58' },
  space: { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 },
  radius: { control: 14, surface: 22, large: 28 },
  type: { largeTitle: 34, title: 24, headline: 18, body: 16, callout: 14, caption: 12 },
} as const;

/** One introduction child, then alternating direct header and body children. */
export function sectionHeaderIndices(sectionCount: number): number[] {
  if (!Number.isFinite(sectionCount) || sectionCount < 0 || !Number.isInteger(sectionCount)) return [];
  if (sectionCount > 1000) throw new RangeError('Use the virtualised section-list component for large collections.');
  return Array.from({ length: sectionCount }, (_, i) => i * 2 + 1);
}
