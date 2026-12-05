export type RevealSize = { width: number; height: number };
export type RevealRect = RevealSize & { x: number; y: number };
export type PullbackGeometry = { scale: number; translateX: number; translateY: number };

/** Rectangles are in the stage's layout coordinates; element is relative to the device frame. */
export function coverPullbackGeometry(stage: RevealSize, frame: RevealRect, element: RevealRect): PullbackGeometry | null {
  const values = [stage.width, stage.height, frame.x, frame.y, frame.width, frame.height, element.x, element.y, element.width, element.height];
  if (!values.every(Number.isFinite) || [stage.width, stage.height, frame.width, frame.height, element.width, element.height].some(n => n <= 0)) return null;
  if (frame.x < 0 || frame.y < 0 || frame.x + frame.width > stage.width + .5 || frame.y + frame.height > stage.height + .5 || element.x < 0 || element.y < 0 || element.x + element.width > frame.width + .5 || element.y + element.height > frame.height + .5) return null;
  const scale = Math.max(stage.width / element.width, stage.height / element.height) * 1.025;
  // An unusually tiny shared element should use the settled layout instead of an excessive GPU surface.
  if (scale > 32) return null;
  return { scale, translateX: stage.width / 2 - (frame.x + frame.width / 2) - (element.x + element.width / 2 - frame.width / 2) * scale, translateY: stage.height / 2 - (frame.y + frame.height / 2) - (element.y + element.height / 2 - frame.height / 2) * scale };
}

export function samplePullback(geometry: PullbackGeometry | null, progress: number, reduced = false): PullbackGeometry {
  'worklet';
  if (!geometry || reduced) return { scale: 1, translateX: 0, translateY: 0 };
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
  const eased = p * p * (3 - 2 * p);
  return { scale: geometry.scale + (1 - geometry.scale) * eased, translateX: geometry.translateX * (1 - eased), translateY: geometry.translateY * (1 - eased) };
}

export const sharedElementPresets = [
  { id: 'property', label: 'Property overview', title: 'Your property. In perspective.', description: 'All your property records, calmly connected.', focus: 'property-photo', animation: 'shared-element-pullback' },
  { id: 'inspection', label: 'Inspections', title: 'Every room. Evidence in place.', description: 'Capture the condition. Keep photos and notes together.', focus: 'room-evidence', animation: 'evidence-assembly' },
  { id: 'expense', label: 'Receipt scanning', title: 'Paperwork. Into perspective.', description: 'Scan a receipt, then check the expense details.', focus: 'receipt-review', animation: 'scan-and-extract' },
  { id: 'documents', label: 'Document storage', title: 'Your records. In order.', description: 'Bring each tenancy’s records into the right folder.', focus: 'property-folder', animation: 'folder-assembly' },
] as const;
export type SharedElementPreset = typeof sharedElementPresets[number]['id'];
/** Canonical name for the four distinct page-specific stories. */
export const sectionScenePresets = sharedElementPresets;
