export const motion = {
  duration: { press: 120, settle: 220, reveal: 280, illustration: 420, ambient: 1200 },
  distance: { pressScale: 0.98, reveal: 12, sheet: 24 },
  color: { purple: '#7435E8', lilac: '#EEE6FA', mint: '#EAF5EF', green: '#21674B', ink: '#241B36', muted: '#756B82', white: '#FFFFFF', border: '#E5DDED', error: '#A73449' },
} as const;

export type HeavenState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';
export type ReceiptStage = 'captured' | 'processing' | 'review' | 'saved';
export const heavenLabels: Record<HeavenState, string> = {
  idle: 'Ask Heaven is ready', listening: 'Listening', thinking: 'Preparing a response', speaking: 'Speaking', error: 'Connection interrupted',
};
export const receiptLabels: Record<ReceiptStage, string> = {
  captured: 'Receipt captured', processing: 'Reading receipt', review: 'Review suggested details', saved: 'Expense saved',
};
export function unit(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}
export function completion(completed: number, total: number): number {
  return Number.isFinite(total) && total > 0 ? unit(completed / total) : 0;
}
