import React, { useEffect, useState, type PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { useMotionPermission } from './preferences';
import { motion, unit } from './tokens';
import { JourneyProgress } from './components';

const c = motion.color;

function useActivityClock(enabled: boolean, active: boolean, duration: number = motion.duration.ambient) {
  const { animate } = useMotionPermission(active);
  const clock = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(clock); clock.value = 0;
    if (enabled && animate) clock.value = withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false);
    return () => cancelAnimation(clock);
  }, [enabled, animate, duration, clock]);
  return { clock, animate: enabled && animate };
}

function ShimmerBlock({ width, height, clock, animate }: { width: number; height: number; clock: SharedValue<number>; animate: boolean }) {
  const band = useAnimatedStyle(() => ({ opacity: animate ? 0.65 : 0, transform: [{ translateX: -width * 0.5 + clock.value * width * 1.5 }] }));
  return <View style={{ width, maxWidth: '100%', height, backgroundColor: c.lilac, borderRadius: 8, overflow: 'hidden' }}><Animated.View style={[{ width: width * 0.5, height, backgroundColor: c.white }, band]} /></View>;
}

/** Mount only in the region whose data is unavailable; preserve already loaded content. */
export function LoadingSkeleton({ variant = 'dashboard', active = true, label = 'Loading records' }: { variant?: 'dashboard' | 'property' | 'document'; active?: boolean; label?: string }) {
  const { clock, animate } = useActivityClock(true, active, 1450);
  const [width, setWidth] = useState(260);
  const block = (fraction: number, height: number, key: string) => <ShimmerBlock key={key} width={width * fraction} height={height} clock={clock} animate={animate} />;
  return <View onLayout={e => setWidth(Math.max(1, e.nativeEvent.layout.width))} accessible accessibilityLabel={label} accessibilityState={{ busy: true }} style={{ gap: 15, width: '100%' }}>
    {variant === 'property' ? block(1, 100, 'image') : null}
    {block(0.55, 15, 'title')}
    {variant === 'dashboard' ? <View style={{ flexDirection: 'row', gap: 12 }}>{block(0.45, 66, 'metric-a')}{block(0.45, 66, 'metric-b')}</View> : null}
    {[0.92, 0.75, 0.85].map((fraction, i) => block(fraction, variant === 'document' ? 8 : 20, `line-${i}`))}
  </View>;
}

function Dot({ clock, index, animate }: { clock: SharedValue<number>; index: number; animate: boolean }) {
  const style = useAnimatedStyle(() => ({ opacity: animate ? 0.4 + (Math.sin(clock.value * Math.PI * 2 - index * 0.8) + 1) * 0.3 : 0.7, transform: [{ translateY: animate ? -Math.max(0, Math.sin(clock.value * Math.PI * 2 - index * 0.8)) * 3 : 0 }] }));
  return <Animated.View style={[s.dot, style]} />;
}

export function ActivityDots({ active = true, label = 'Working' }: { active?: boolean; label?: string }) {
  const { clock, animate } = useActivityClock(true, active);
  return <View style={s.activity} accessible accessibilityLabel={label} accessibilityState={{ busy: true }}><View style={s.dots}>{[0, 1, 2].map(i => <Dot key={i} clock={clock} index={i} animate={animate} />)}</View><Text style={s.secondary}>{label}</Text></View>;
}

export function AsyncActionButton({ status, label, busyLabel = 'Saving', onPress, disabled = false, active = true }: { status: 'idle' | 'loading' | 'success' | 'error'; label: string; busyLabel?: string; onPress: () => void; disabled?: boolean; active?: boolean }) {
  const busy = status === 'loading';
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress} style={[s.action, (busy || disabled) && { opacity: 0.7 }]}>
    {busy ? <View style={s.buttonRow}><View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ backgroundColor: c.white, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}><ActivityDots active={active} label="" /></View><Text style={s.actionText}>{busyLabel}</Text></View> : <Text style={s.actionText}>{status === 'success' ? 'Saved' : status === 'error' ? 'Try again' : label}</Text>}
  </Pressable>;
}

export function TransferStatus({ status, progress = null, label, active = true }: { status: 'idle' | 'uploading' | 'paused' | 'complete' | 'error'; progress?: number | null; label: string; active?: boolean }) {
  const { animate } = useMotionPermission(active);
  const amount = useSharedValue(unit(progress ?? 0));
  useEffect(() => { amount.value = animate ? withTiming(unit(progress ?? 0), { duration: motion.duration.settle }) : unit(progress ?? 0); return () => cancelAnimation(amount); }, [progress, animate, amount]);
  const bar = useAnimatedStyle(() => ({ width: `${amount.value * 100}%` as `${number}%` }));
  const statusLabel = { idle: 'Ready', uploading: 'Uploading', paused: 'Paused · waiting for connection', complete: 'Upload confirmed', error: 'Upload failed · retry available' }[status];
  return <View style={s.stack}><Text style={s.heading}>{label}</Text><Text style={s.secondary} accessibilityLiveRegion="polite">{statusLabel}</Text>{progress === null && status === 'uploading' ? <ActivityDots active={active} label="Waiting for progress" /> : progress !== null ? <View accessible accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(unit(progress) * 100) }}><View style={s.track}><Animated.View style={[s.progress, bar]} /></View><Text style={s.secondary}>{Math.round(unit(progress) * 100)}%</Text></View> : null}</View>;
}

/** Use within the platform refresh control; this component does not implement the pull gesture. */
export function RefreshFeedback({ refreshing, active = true, updatedLabel = 'Up to date' }: { refreshing: boolean; active?: boolean; updatedLabel?: string }) {
  return refreshing ? <ActivityDots active={active} label="Refreshing records" /> : <Text style={s.secondary} accessibilityLiveRegion="polite">{updatedLabel}</Text>;
}

export function FeedbackBanner({ kind, message, visible = true, active = true, onRetry }: { kind: 'info' | 'success' | 'error' | 'offline'; message: string; visible?: boolean; active?: boolean; onRetry?: () => void }) {
  const { animate } = useMotionPermission(active);
  const entered = useSharedValue(0);
  useEffect(() => { entered.value = animate ? withTiming(visible ? 1 : 0, { duration: motion.duration.reveal }) : visible ? 1 : 0; return () => cancelAnimation(entered); }, [visible, animate, entered]);
  const reveal = useAnimatedStyle(() => ({ opacity: entered.value, transform: [{ translateY: (1 - entered.value) * 8 }] }));
  return visible ? <Animated.View style={[s.banner, { backgroundColor: kind === 'success' ? c.mint : kind === 'error' ? '#F9EBEF' : c.lilac }, reveal]} accessible={!onRetry} accessibilityLiveRegion="polite"><Text style={[s.heading, kind === 'error' && { color: c.error }]}>{message}</Text>{onRetry ? <Pressable accessibilityRole="button" onPress={onRetry} style={{ paddingVertical: 10 }}><Text style={{ color: c.purple, fontWeight: '600' }}>Try again</Text></Pressable> : null}</Animated.View> : null;
}

/** Crossfades the confirmed amount; it never counts through invented intermediate balances. */
export function AnimatedAmount({ value, currency = 'GBP', active = true, label = 'Recorded amount' }: { value: number; currency?: string; active?: boolean; label?: string }) {
  const { animate } = useMotionPermission(active);
  const entered = useSharedValue(1);
  useEffect(() => { cancelAnimation(entered); entered.value = animate ? 0 : 1; if (animate) entered.value = withTiming(1, { duration: motion.duration.settle }); return () => cancelAnimation(entered); }, [value, animate, entered]);
  const style = useAnimatedStyle(() => ({ opacity: entered.value, transform: [{ translateY: (1 - entered.value) * 5 }] }));
  const formatted = Number.isFinite(value) ? new Intl.NumberFormat('en-GB', { style: 'currency', currency }).format(value) : 'Amount unavailable';
  return <Animated.Text style={[s.amount, style]} accessibilityLabel={`${label}: ${formatted}`}>{formatted}</Animated.Text>;
}

export function AnimatedTabs({ labels, selected, onSelect, active = true }: { labels: string[]; selected: number; onSelect: (index: number) => void; active?: boolean }) {
  const { animate } = useMotionPermission(active);
  const count = Math.max(1, labels.length);
  const target = Number.isFinite(selected) ? Math.max(0, Math.min(labels.length - 1, Math.floor(selected))) : 0;
  const index = useSharedValue(target);
  useEffect(() => { index.value = animate ? withTiming(target, { duration: motion.duration.settle }) : target; return () => cancelAnimation(index); }, [target, animate, index]);
  const indicator = useAnimatedStyle(() => ({ left: `${index.value * 100 / count}%` as `${number}%` }));
  return <View style={s.tabs}><Animated.View pointerEvents="none" style={[s.tabIndicator, { width: `${100 / count}%` }, indicator]} />{labels.map((text, i) => <Pressable key={`${i}-${text}`} accessibilityRole="tab" accessibilityState={{ selected: i === target }} onPress={() => onSelect(i)} style={s.tab}><Text style={{ color: i === target ? c.purple : c.muted, fontSize: 13 }}>{text}</Text></Pressable>)}</View>;
}

export function ExpandablePanel({ title, expanded, onToggle, children, active = true }: PropsWithChildren<{ title: string; expanded: boolean; onToggle: () => void; active?: boolean }>) {
  const { animate } = useMotionPermission(active);
  const [height, setHeight] = useState(0);
  const open = useSharedValue(0);
  useEffect(() => { open.value = animate ? withTiming(expanded ? height : 0, { duration: motion.duration.reveal }) : expanded ? height : 0; return () => cancelAnimation(open); }, [expanded, height, animate, open]);
  const style = useAnimatedStyle(() => ({ height: open.value }));
  return <View><Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onToggle} style={s.accordionButton}><Text style={s.heading}>{title}</Text><Text>{expanded ? '−' : '+'}</Text></Pressable><Animated.View style={[{ overflow: 'hidden' }, style]} accessibilityElementsHidden={!expanded} importantForAccessibility={expanded ? 'auto' : 'no-hide-descendants'} pointerEvents={expanded ? 'auto' : 'none'}><View onLayout={e => setHeight(e.nativeEvent.layout.height)} style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: 16 }}>{children}</View></Animated.View></View>;
}

export function InlineValidation({ status, message, active = true }: { status: 'idle' | 'checking' | 'valid' | 'error'; message: string; active?: boolean }) {
  return status === 'checking' ? <ActivityDots active={active} label={message} /> : status === 'idle' ? null : <FeedbackBanner kind={status === 'error' ? 'error' : 'success'} message={message} active={active} />;
}

export function StepIndicator({ labels, current, active = true }: { labels: string[]; current: number; active?: boolean }) {
  const step = Number.isFinite(current) ? Math.max(0, Math.min(labels.length, Math.floor(current))) : 0;
  return <View style={{ gap: 9 }}>
    {labels.map((label, i) => <View key={`${i}-${label}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }} accessible accessibilityLabel={`${label}: ${i < step ? 'recorded' : i === step ? 'current step' : 'upcoming'}`}>
      <View style={[s.step, { backgroundColor: i <= step ? c.purple : c.lilac }]}><Text style={{ color: i <= step ? c.white : c.muted }}>{i < step ? '✓' : i + 1}</Text></View>
      <Text style={s.secondary}>{label}</Text>
    </View>)}
    <JourneyProgress value={labels.length ? unit(step / labels.length) : 0} label="Preparation steps recorded" active={active} />
  </View>;
}

const s = StyleSheet.create({
  stack: { gap: 10 }, heading: { color: c.ink, fontSize: 14, fontWeight: '600' }, secondary: { color: c.muted, fontSize: 12 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 20 }, dot: { width: 5, height: 5, borderRadius: 4, backgroundColor: c.purple },
  activity: { flexDirection: 'row', alignItems: 'center', gap: 10 }, buttonRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  action: { minHeight: 48, borderRadius: 14, padding: 14, justifyContent: 'center', alignItems: 'center', backgroundColor: c.purple }, actionText: { color: c.white, fontWeight: '600', fontSize: 14 },
  track: { height: 5, backgroundColor: c.lilac, overflow: 'hidden', borderRadius: 5, marginBottom: 6 }, progress: { height: 5, backgroundColor: c.purple, borderRadius: 5 },
  banner: { padding: 16, borderRadius: 14, gap: 8 }, amount: { fontSize: 30, color: c.ink, fontWeight: '600', fontVariant: ['tabular-nums'] },
  tabs: { flexDirection: 'row', backgroundColor: c.lilac, borderRadius: 12, overflow: 'hidden', position: 'relative' }, tab: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12, minHeight: 44 },
  tabIndicator: { position: 'absolute', top: 3, bottom: 3, backgroundColor: c.white, borderRadius: 10 }, accordionButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, backgroundColor: c.lilac, borderRadius: 12 },
  step: { width: 25, height: 25, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
});
