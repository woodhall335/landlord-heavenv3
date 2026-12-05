export interface ProductRevealFrame {
  launch: number;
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

/** One reversible scroll timeline: full photograph, phone landing, three screens. */
export function getProductRevealFrame(progress: number): ProductRevealFrame {
  const p = Math.max(0, Math.min(1, progress));
  const intro = 1 - segment(p, .025, .085);
  const questions = segment(p, .45, .53);
  const review = segment(p, .63, .71);
  const preview = segment(p, .81, .89);
  const scenes: ProductRevealFrame['scenes'] = [1 - questions, questions - review, review - preview, preview];
  return {
    launch: segment(p, .045, .33),
    detailsOpacity: segment(p, .33, .4),
    copyOpacity: Math.max(intro, segment(p, .24, .31)),
    introScrim: intro,
    tone: p < .2 ? 'light' : 'dark',
    scene: scenes.indexOf(Math.max(...scenes)),
    scenes,
    offsets: [-16 * questions, 18 * (1 - questions) - 16 * review, 18 * (1 - review) - 16 * preview, 18 * (1 - preview)],
  };
}
