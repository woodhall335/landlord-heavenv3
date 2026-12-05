function phase(value: number, from: number, to: number) {
  'worklet';
  const p = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  const t = Math.max(0, Math.min(1, (p - from) / (to - from)));
  return t * t * (3 - 2 * t);
}
export function inspectionSceneState(progress: number, reduced = false) {
  'worklet';
  const p = reduced ? 1 : progress;
  const frame = phase(p, 0, .35);
  return { photoScale: 1.08 - frame * .08, photoY: (1 - frame) * 20, detail: phase(p, .28, .55), firstNote: phase(p, .45, .60), secondNote: phase(p, .60, .75) };
}
export function receiptSceneState(progress: number, reduced = false) {
  'worklet';
  const p = reduced ? 1 : progress;
  return { scan: reduced ? 0 : phase(p, .10, .58), scanOpacity: reduced ? 0 : phase(p, .06, .12) * (1 - phase(p, .52, .60)), result: phase(p, .48, .80) };
}
export function documentSceneState(progress: number, reduced = false) {
  'worklet';
  const p = reduced ? 1 : progress;
  return { filing: phase(p, .15, .80), folder: phase(p, .20, .60), label: phase(p, .65, .90) };
}
