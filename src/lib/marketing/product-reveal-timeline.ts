export interface ProductRevealFrame {
  launch: number;
  messageMix: number;
  detailsOpacity: number;
  copyOpacity: number;
  introScrim: number;
  tone: 'light' | 'dark';
  scene: number;
  scenes: [number, number, number, number];
  offsets: [number, number, number, number];
}

function segment(progress: number, start: number, end: number): number {
  if (progress <= start) return 0;
  if (progress >= end) return 1;
  const x = (progress - start) / (end - start);
  return Math.max(0, Math.min(1, x * x * x * (x * (x * 6 - 15) + 10)));
}

/** One reversible scroll timeline: two full-photo text slides, phone landing, three screens. */
export function getProductRevealFrame(progress: number): ProductRevealFrame {
  const p = Math.max(0, Math.min(1, progress));
  const intro = 1 - segment(p, .42, .47);
  const questions = segment(p, .74, .79);
  const review = segment(p, .83, .88);
  const preview = segment(p, .92, .97);
  const scenes: ProductRevealFrame['scenes'] = [1 - questions, questions - review, review - preview, preview];
  return {
    launch: segment(p, .48, .68),
    messageMix: segment(p, .18, .24),
    detailsOpacity: segment(p, .68, .72),
    copyOpacity: Math.max(intro, segment(p, .62, .68)),
    introScrim: intro,
    tone: p < .58 ? 'light' : 'dark',
    scene: scenes.indexOf(Math.max(...scenes)),
    scenes,
    offsets: [-16 * questions, 18 * (1 - questions) - 16 * review, 18 * (1 - review) - 16 * preview, 18 * (1 - preview)],
  };
}
