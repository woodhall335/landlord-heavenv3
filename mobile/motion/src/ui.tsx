import React, { type PropsWithChildren, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, SectionList, StyleSheet, Text, View, type SectionListData, type TextProps, type TextStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MD3LightTheme, PaperProvider, TextInput, type TextInputProps } from 'react-native-paper';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { MotionProvider, useMotionPreferences } from './preferences';
import { MotionPressable } from './components';
import { sectionHeaderIndices, ui } from './ui-tokens';

const c = ui.color;
export const landlordTheme = {
  ...MD3LightTheme,
  roundness: ui.radius.control,
  colors: { ...MD3LightTheme.colors, primary: c.purple, background: c.canvas, surface: c.surface, surfaceVariant: c.surface, onSurface: c.ink, onSurfaceVariant: c.secondary, outline: c.line, error: c.error },
};

export function AppUIProvider({ children, reduceMotion = false }: PropsWithChildren<{ reduceMotion?: boolean }>) {
  return <PaperProvider theme={landlordTheme}><MotionProvider reduceMotion={reduceMotion}>{children}</MotionProvider></PaperProvider>;
}

export function AppText({ variant = 'body', style, ...props }: TextProps & { variant?: keyof typeof ui.type }) {
  const variants: Partial<Record<keyof typeof ui.type, TextStyle>> = { largeTitle: { fontWeight: '700', letterSpacing: -1.1 }, title: { fontWeight: '600', letterSpacing: -0.6 }, headline: { fontWeight: '600' } };
  const emphasis = variants[variant] ?? {};
  return <Text {...props} allowFontScaling style={[{ color: c.ink, fontSize: ui.type[variant] }, emphasis, style]} />;
}

export function InsetGroup({ children }: PropsWithChildren) {
  return <View style={s.group}>{children}</View>;
}

export function StatusPill({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'success' | 'warning' }) {
  const colors = { neutral: [c.lavender, c.purple], success: [c.successFill, c.success], warning: [c.warningFill, c.warning] }[tone];
  return <View style={[s.pill, { backgroundColor: colors[0] }]}><AppText variant="caption" style={{ color: colors[1], fontWeight: '600' }}>{label}</AppText></View>;
}

export function InsetRow({ title, subtitle, value, leading, onPress, destructive = false, last = false }: { title: string; subtitle?: string; value?: string; leading?: ReactNode; onPress?: () => void; destructive?: boolean; last?: boolean }) {
  const content = <View style={s.rowContent}>{leading ? <View style={s.leading}>{leading}</View> : null}<View style={{ flex: 1, gap: 4 }}><AppText style={destructive ? { color: c.error } : undefined}>{title}</AppText>{subtitle ? <AppText variant="caption" style={{ color: c.secondary }}>{subtitle}</AppText> : null}</View>{value ? <AppText variant="callout" style={{ color: c.secondary, flexShrink: 1 }}>{value}</AppText> : null}{onPress ? <Text style={{ color: c.subtle, fontSize: 24 }} accessibilityElementsHidden>›</Text> : null}</View>;
  return <View style={!last ? s.rowDivider : undefined}>{onPress ? <MotionPressable accessibilityRole="button" accessibilityLabel={[title, subtitle, value].filter(Boolean).join(', ')} onPress={onPress} style={s.row}>{content}</MotionPressable> : <View style={s.row}>{content}</View>}</View>;
}

export function PrimaryAction({ label, onPress, disabled = false, accessibilityHint }: { label: string; onPress: () => void; disabled?: boolean; accessibilityHint?: string }) {
  return <MotionPressable accessibilityRole="button" accessibilityState={{ disabled }} accessibilityHint={accessibilityHint} disabled={disabled} onPress={onPress} style={[s.primary, disabled && { opacity: 0.45 }]}><AppText style={{ color: c.surface, fontWeight: '600', textAlign: 'center' }}>{label}</AppText></MotionPressable>;
}

export function FormField({ errorText, ...props }: TextInputProps & { errorText?: string }) {
  return <View style={{ gap: 6 }}><TextInput {...props} error={!!errorText || props.error} mode="outlined" outlineStyle={{ borderRadius: ui.radius.control }} style={[{ backgroundColor: c.surface, fontSize: ui.type.body }, props.style]} />{errorText ? <AppText variant="caption" accessibilityLiveRegion="polite" style={{ color: c.error }}>{errorText}</AppText> : null}</View>;
}

export function MetricPair({ first, second }: { first: { label: string; value: string }; second: { label: string; value: string } }) {
  return <View style={s.metrics}>{[first, second].map((item, index) => <View key={index} style={s.metric}><AppText variant="caption" style={{ color: c.secondary }}>{item.label}</AppText><AppText variant="title" style={{ fontVariant: ['tabular-nums'] }}>{item.value}</AppText></View>)}</View>;
}

export type StickySection = { id: string; title: string; subtitle?: string; accessory?: ReactNode; content: ReactNode };

/** For a bounded detail screen. Use PremiumSectionList for a large ledger or portfolio. */
export function StickySectionScreen({ title, eyebrow, subtitle, introduction, sections, onBack, backLabel = 'Back', action, refreshing = false, onRefresh }: { title: string; eyebrow?: string; subtitle?: string; introduction?: ReactNode; sections: StickySection[]; onBack?: () => void; backLabel?: string; action?: ReactNode; refreshing?: boolean; onRefresh?: () => void }) {
  const insets = useSafeAreaInsets();
  const { reduced } = useMotionPreferences();
  const scroll = useSharedValue(0);
  const heroHeight = useSharedValue(150);
  const onScroll = useAnimatedScrollHandler(event => { scroll.value = event.contentOffset.y; });
  const compactTitle = useAnimatedStyle(() => {
    const threshold = Math.max(40, heroHeight.value - 56);
    const opacity = reduced ? (scroll.value > threshold ? 1 : 0) : Math.max(0, Math.min(1, (scroll.value - threshold + 18) / 24));
    return { opacity };
  });
  const bar = useAnimatedStyle(() => ({ borderBottomColor: scroll.value > 8 ? c.line : 'transparent' }));
  const children: ReactNode[] = [<View key="introduction" style={s.hero}>{eyebrow ? <AppText variant="caption" style={s.eyebrow}>{eyebrow}</AppText> : null}<AppText variant="largeTitle" accessibilityRole="header" onLayout={event => { heroHeight.value = event.nativeEvent.layout.y + event.nativeEvent.layout.height + 30; }}>{title}</AppText>{subtitle ? <AppText style={{ color: c.secondary, lineHeight: 24 }}>{subtitle}</AppText> : null}{introduction}</View>];
  for (const section of sections) {
    children.push(<View key={`${section.id}-header`} style={s.stickyHeader}><View style={{ flex: 1, gap: 3 }}><AppText variant="headline" accessibilityRole="header">{section.title}</AppText>{section.subtitle ? <AppText variant="caption" style={{ color: c.secondary }}>{section.subtitle}</AppText> : null}</View>{section.accessory}</View>);
    children.push(<View key={`${section.id}-content`} style={s.sectionContent}>{section.content}</View>);
  }
  return <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Animated.View style={[s.compactBar, { paddingTop: insets.top }, bar]}><View style={s.compactInner}>{onBack ? <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={s.back}><AppText variant="callout" style={{ color: c.purple }}>‹ {backLabel}</AppText></Pressable> : <View style={{ width: 56 }} />}<Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ flex: 1 }, compactTitle]}><AppText variant="headline" numberOfLines={1} style={{ textAlign: 'center' }}>{title}</AppText></Animated.View><View style={{ width: 56 }} /></View></Animated.View>
    <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} stickyHeaderIndices={sectionHeaderIndices(sections.length)} contentInsetAdjustmentBehavior="never" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'} keyboardShouldPersistTaps="handled" refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.purple} colors={[c.purple]} /> : undefined} contentContainerStyle={{ paddingBottom: action ? 20 : insets.bottom + 24 }}>{children}</Animated.ScrollView>
    {action ? <View style={[s.actionDock, { paddingBottom: Math.max(insets.bottom, 12) }]}>{action}</View> : null}
  </KeyboardAvoidingView>;
}

type ListSection = { id: string; title: string };
export function PremiumSectionList<Item>({ sections, renderItem, keyExtractor, header, refreshing = false, onRefresh }: { sections: ReadonlyArray<SectionListData<Item, ListSection>>; renderItem: (item: Item) => React.ReactElement; keyExtractor: (item: Item, index: number) => string; header?: ReactNode; refreshing?: boolean; onRefresh?: () => void }) {
  const insets = useSafeAreaInsets();
  return <SectionList<Item, ListSection> sections={sections} keyExtractor={keyExtractor} renderItem={({ item }) => renderItem(item)} stickySectionHeadersEnabled ListHeaderComponent={header ? <View>{header}</View> : undefined} renderSectionHeader={({ section }) => <View style={s.stickyHeader}><AppText variant="headline" accessibilityRole="header">{section.title}</AppText></View>} refreshing={refreshing} onRefresh={onRefresh} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} style={s.screen} />;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.canvas }, group: { backgroundColor: c.surface, borderRadius: ui.radius.surface, overflow: 'hidden' },
  row: { minHeight: 58, paddingHorizontal: 17, paddingVertical: 15 }, rowContent: { flexDirection: 'row', alignItems: 'center', gap: 12 }, rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line },
  leading: { width: 34, minHeight: 34, borderRadius: 10, backgroundColor: c.lavender, alignItems: 'center', justifyContent: 'center' },
  primary: { minHeight: 50, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: c.purple, borderRadius: ui.radius.control },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9 }, metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 }, metric: { flex: 1, minWidth: 125, backgroundColor: c.surface, padding: 18, borderRadius: ui.radius.surface, gap: 8 },
  compactBar: { borderBottomWidth: StyleSheet.hairlineWidth, backgroundColor: c.canvas, zIndex: 4 }, compactInner: { minHeight: 50, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 8 }, back: { minWidth: 56, minHeight: 44, justifyContent: 'center' },
  hero: { paddingHorizontal: 24, paddingTop: 8, paddingBottom: 25, gap: 13 }, eyebrow: { color: c.purple, textTransform: 'uppercase', letterSpacing: 1.1, fontWeight: '600' },
  stickyHeader: { backgroundColor: c.canvas, paddingHorizontal: 24, paddingVertical: 14, minHeight: 51, flexDirection: 'row', alignItems: 'center', gap: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: c.line },
  sectionContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 26, gap: 12 }, actionDock: { paddingHorizontal: 20, paddingTop: 12, backgroundColor: c.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line },
});
