import React, { useEffect, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { completion, heavenLabels, motion, receiptLabels, unit, type HeavenState, type ReceiptStage } from './tokens';
import { useMotionPermission } from './preferences';

const c = motion.color;

export function MotionReveal({ children, visible = true, active = true, style }: PropsWithChildren<{ visible?: boolean; active?: boolean; style?: StyleProp<ViewStyle> }>) {
  const { animate } = useMotionPermission(active);
  const progress = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    progress.value = animate ? withTiming(visible ? 1 : 0, { duration: motion.duration.reveal }) : visible ? 1 : 0;
    return () => cancelAnimation(progress);
  }, [visible, animate, progress]);
  const animated = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ translateY: (1 - progress.value) * motion.distance.reveal }] }));
  return <Animated.View pointerEvents={visible ? 'auto' : 'none'} accessibilityElementsHidden={!visible} importantForAccessibility={visible ? 'auto' : 'no-hide-descendants'} style={[style, animated]}>{children}</Animated.View>;
}

export function MotionPressable({ children, style, active = true, onPressIn, onPressOut, disabled, ...props }: PropsWithChildren<Omit<PressableProps, 'children' | 'style'> & { active?: boolean; style?: StyleProp<ViewStyle> }>) {
  const { animate } = useMotionPermission(active);
  const scale = useSharedValue(1);
  useEffect(() => { if (!animate || disabled) { cancelAnimation(scale); scale.value = 1; } return () => cancelAnimation(scale); }, [animate, disabled, scale]);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return <Animated.View style={animated}><Pressable {...props} disabled={disabled} style={style} onPressIn={event => { if (animate && !disabled) scale.value = withTiming(motion.distance.pressScale, { duration: motion.duration.press }); onPressIn?.(event); }} onPressOut={event => { scale.value = animate ? withTiming(1, { duration: motion.duration.settle }) : 1; onPressOut?.(event); }}>{children}</Pressable></Animated.View>;
}

/** level comes from measured microphone or playback amplitude; it is never simulated here. */
export function HeavenActivity({ state, level = 0, active = true }: { state: HeavenState; level?: number; active?: boolean }) {
  const { animate } = useMotionPermission(active);
  const amplitude = useSharedValue(0);
  const breath = useSharedValue(0);
  useEffect(() => {
    amplitude.value = animate && (state === 'listening' || state === 'speaking') ? withTiming(unit(level), { duration: motion.duration.press }) : 0;
    return () => cancelAnimation(amplitude);
  }, [level, state, animate, amplitude]);
  useEffect(() => {
    cancelAnimation(breath);
    breath.value = 0;
    if (animate && state === 'thinking') breath.value = withRepeat(withSequence(withTiming(1, { duration: motion.duration.ambient, easing: Easing.inOut(Easing.quad) }), withTiming(0, { duration: motion.duration.ambient, easing: Easing.inOut(Easing.quad) })), -1, false);
    return () => cancelAnimation(breath);
  }, [state, animate, breath]);
  const orb = useAnimatedStyle(() => ({ transform: [{ scale: 1 + amplitude.value * 0.1 + breath.value * 0.035 }] }));
  return <View style={s.scene} accessible accessibilityLabel={heavenLabels[state]} accessibilityLiveRegion="polite"><View style={s.halo}><Animated.View style={[s.orb, state === 'error' && { backgroundColor: c.error }, orb]}><Text style={s.orbText}>{state === 'error' ? '!' : 'h'}</Text></Animated.View></View><Text style={s.caption}>{heavenLabels[state]}</Text></View>;
}

export function JourneyProgress({ value, label, active = true }: { value: number; label: string; active?: boolean }) {
  const { animate } = useMotionPermission(active);
  const target = unit(value);
  const width = useSharedValue(target);
  useEffect(() => { width.value = animate ? withTiming(target, { duration: motion.duration.settle }) : target; return () => cancelAnimation(width); }, [target, animate, width]);
  const animated = useAnimatedStyle(() => ({ width: `${width.value * 100}%` as `${number}%` }));
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(target * 100) }}><View style={s.track}><Animated.View style={[s.fill, animated]} /></View></View>;
}

/** Caller advances the stage after the corresponding operation, including confirmed save. */
export function ReceiptJourney({ stage, active = true }: { stage: ReceiptStage; active?: boolean }) {
  const { animate } = useMotionPermission(active);
  const scan = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(scan); scan.value = 0;
    if (animate && stage === 'processing') scan.value = withRepeat(withTiming(1, { duration: motion.duration.ambient, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(scan);
  }, [stage, animate, scan]);
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: scan.value * 105 }], opacity: animate && stage === 'processing' ? 0.8 : 0 }));
  return <View style={s.scene}><View style={s.receipt}><Text style={s.paperTitle}>RECEIPT</Text><View style={s.rule} /><View style={s.rule} /><View style={[s.rule, { width: '55%' }]} /><Text style={s.paperTitle}>{stage === 'saved' ? 'Saved' : stage === 'review' ? 'Review fields' : 'Source document'}</Text><Animated.View style={[s.scan, line]} /></View><Text style={s.caption} accessibilityLiveRegion="polite">{receiptLabels[stage]}</Text></View>;
}

export function InspectionProgress({ completed, total, finalised = false, active = true }: { completed: number; total: number; finalised?: boolean; active?: boolean }) {
  const value = completion(completed, total);
  return <View style={s.scene}><View style={s.report}><Text style={s.paperTitle}>Inspection report</Text>{[0, 1, 2].map(i => <View key={i} style={s.reportRow}><View style={[s.box, value >= (i + 1) / 3 && s.boxDone]}><Text style={s.tick}>{value >= (i + 1) / 3 ? '✓' : ''}</Text></View><View style={[s.rule, { width: 105 }]} /></View>)}<JourneyProgress value={value} label="Inspection items recorded" active={active} /></View><Text style={s.caption} accessibilityLiveRegion="polite">{finalised ? 'Report finalised' : `${Math.round(value * 100)}% recorded · review before finalising`}</Text></View>;
}

export function PropertySetup({ step, total = 3, active = true }: { step: number; total?: number; active?: boolean }) {
  const value = completion(step, total);
  const { animate } = useMotionPermission(active);
  const reveal = useSharedValue(value);
  useEffect(() => { reveal.value = animate ? withTiming(value, { duration: motion.duration.illustration }) : value; return () => cancelAnimation(reveal); }, [value, animate, reveal]);
  const fill = useAnimatedStyle(() => ({ opacity: 0.2 + reveal.value * 0.8, transform: [{ translateY: (1 - reveal.value) * 6 }] }));
  return <View style={s.scene}><Animated.View style={[s.house, fill]}><View style={s.roof} /><View style={s.facade}><View style={s.window} /><View style={s.door} /><View style={s.window} /></View></Animated.View><View style={{ width: 180 }}><JourneyProgress value={value} label="Property setup" active={active} /></View><Text style={s.caption}>{value === 1 ? 'Setup details recorded' : 'Build your property record'}</Text></View>;
}

/** Quiet by design: no permanent idle animation or fabricated progress. */
export function EmptyProperty({ label = 'Your property starts here' }: { label?: string }) {
  return <View style={s.scene}><View style={s.folderTab} /><View style={s.folder}><Text style={s.folderPlus}>+</Text></View><Text style={s.caption}>{label}</Text></View>;
}

const s = StyleSheet.create({
  scene: { alignItems: 'center', justifyContent: 'center', minHeight: 230, padding: 20, gap: 22 },
  caption: { color: c.ink, fontSize: 14, textAlign: 'center', maxWidth: 280 },
  halo: { width: 146, height: 146, borderRadius: 73, backgroundColor: c.lilac, alignItems: 'center', justifyContent: 'center' },
  orb: { width: 112, height: 112, borderRadius: 56, backgroundColor: c.purple, alignItems: 'center', justifyContent: 'center' },
  orbText: { color: c.white, fontSize: 48, fontWeight: '600' },
  track: { height: 5, borderRadius: 5, backgroundColor: c.lilac, overflow: 'hidden' },
  fill: { height: 5, borderRadius: 5, backgroundColor: c.purple },
  receipt: { width: 160, minHeight: 160, padding: 18, backgroundColor: c.white, borderWidth: 1, borderColor: c.border, gap: 15, overflow: 'hidden' },
  paperTitle: { color: c.ink, fontSize: 13, fontWeight: '600' },
  rule: { height: 5, borderRadius: 3, backgroundColor: c.lilac, width: '100%' },
  scan: { position: 'absolute', top: 18, left: 8, right: 8, height: 3, borderRadius: 2, backgroundColor: c.purple },
  report: { width: 205, padding: 20, backgroundColor: c.white, borderRadius: 16, borderWidth: 1, borderColor: c.border, gap: 18 },
  reportRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
  boxDone: { backgroundColor: c.purple, borderColor: c.purple },
  tick: { color: c.white, fontSize: 14 },
  house: { width: 160, height: 155, alignItems: 'center', justifyContent: 'flex-end' },
  roof: { width: 100, height: 100, transform: [{ rotate: '45deg' }], backgroundColor: c.purple, position: 'absolute', top: 12, borderRadius: 10 },
  facade: { width: 138, height: 99, borderRadius: 9, backgroundColor: c.lilac, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  window: { width: 23, height: 29, borderRadius: 6, backgroundColor: c.white },
  door: { width: 32, height: 57, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: c.purple, alignSelf: 'flex-end' },
  folder: { width: 165, height: 100, backgroundColor: c.lilac, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  folderTab: { width: 66, height: 20, backgroundColor: c.lilac, borderTopLeftRadius: 9, borderTopRightRadius: 9, marginBottom: -24, alignSelf: 'center', marginRight: 90 },
  folderPlus: { color: c.purple, fontSize: 40, fontWeight: '300' },
});
