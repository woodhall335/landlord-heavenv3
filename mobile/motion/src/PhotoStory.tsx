import React, { useState, type ReactNode } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMotionPreferences } from './preferences';
import { AppText } from './ui';

export type PhotoEffect = 'crossfade' | 'rise' | 'slide' | 'zoom' | 'fade-white';
export type PhotoChapter = { id: string; image?: ImageSourcePropType; visual?: ReactNode; imageDescription: string; effect?: PhotoEffect; eyebrow?: string; title: string; description: string; content?: ReactNode };

function PinnedPhoto({ chapter, index, scroll, starts, reduced, width, height }: { chapter: PhotoChapter; index: number; scroll: SharedValue<number>; starts: SharedValue<number[]>; reduced: boolean; width: number; height: number }) {
  const [failed, setFailed] = useState(false);
  const mobile = width < 640;
  const primary = mobile ? { left: width * .29, top: height * .40, width: width * .46, height: height * .53, angle: '1deg' } : { left: width * .59, top: height * .09, width: width * .24, height: height * .74, angle: '1deg' };
  const supporting = mobile ? { left: width * .10, top: height * .76, width: width * .80, height: height * .16, angle: '0deg' } : { left: width * .52, top: height * .70, width: width * .34, height: height * .18, angle: '0deg' };
  const placement = index === 1 ? primary : supporting;
  const style = useAnimatedStyle(() => {
    const start = starts.value[index] ?? Number.MAX_SAFE_INTEGER;
    const next = starts.value[index + 1] ?? Number.MAX_SAFE_INTEGER;
    const y = Math.max(0, scroll.value);
    const enter = index <= 1 ? 1 : reduced ? (y >= start ? 1 : 0) : Math.max(0, Math.min(1, (y - start + height * .65) / (height * .65)));
    const leave = index <= 1 ? 1 : reduced ? (y < next ? 1 : 0) : Math.max(0, Math.min(1, (next - height * .65 - y) / (height * .25)));
    const lift = reduced ? 0 : 1 - enter;
    return { opacity: index === 0 ? .07 : Math.min(enter, leave), transform: [{ translateX: index > 1 && chapter.effect === 'slide' ? lift * 20 : 0 }, { translateY: index > 1 && chapter.effect === 'rise' ? lift * 20 : 0 }, { scale: index > 1 && chapter.effect === 'zoom' ? .96 + enter * .04 : 1 }, { rotate: index === 0 || reduced ? '0deg' : placement.angle }] };
  });
  return <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[index === 0 ? StyleSheet.absoluteFill : [styles.photo, { left: placement.left, top: placement.top, width: placement.width, height: placement.height, zIndex: index }], style]}>{chapter.visual ?? (!failed && chapter.image ? <Image source={chapter.image} resizeMode="cover" onError={() => setFailed(true)} style={StyleSheet.absoluteFill} /> : null)}{index === 0 ? <View style={[StyleSheet.absoluteFill, styles.scrim]} /> : null}</Animated.View>;
}

/** One quiet photographic backdrop, a primary device and one supporting layer at a time. */
export function PhotoStoryScreen({ chapters, header, action }: { chapters: PhotoChapter[]; header?: ReactNode; action?: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { reduced } = useMotionPreferences();
  const [height, setHeight] = useState(600);
  const [width, setWidth] = useState(390);
  const scroll = useSharedValue(0);
  const starts = useSharedValue<number[]>([0]);
  const onScroll = useAnimatedScrollHandler(event => { scroll.value = event.contentOffset.y; });
  if (chapters.length > 5) throw new RangeError('PhotoStoryScreen supports a backdrop and up to four product layers.');
  return <View style={styles.screen}>
    {header ? <View style={[styles.chrome, { paddingTop: insets.top }]}>{header}</View> : <View style={{ height: insets.top, backgroundColor: '#fff' }} />}
    <View style={styles.stage} onLayout={event => { setHeight(Math.max(1, event.nativeEvent.layout.height)); setWidth(Math.max(1, event.nativeEvent.layout.width)); }}>
      {chapters.map((chapter, index) => <PinnedPhoto key={chapter.id} chapter={chapter} index={index} scroll={scroll} starts={starts} reduced={reduced} width={width} height={height} />)}
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentInsetAdjustmentBehavior="never" style={styles.scroll}>
        {chapters.map((chapter, index) => <View key={chapter.id} onLayout={event => { const values = [...starts.value]; values[index] = event.nativeEvent.layout.y; starts.value = values; }} style={[styles.chapter, { minHeight: height }]}>
          <View style={[styles.copy, { width: width < 640 ? '100%' : '35%' }]}>{chapter.eyebrow ? <AppText variant="caption" style={styles.eyebrow}>{chapter.eyebrow}</AppText> : null}<AppText variant="largeTitle" accessibilityRole="header" style={styles.white}>{chapter.title}</AppText><AppText style={styles.body}>{chapter.description}</AppText><AppText variant="caption" style={styles.photoCaption}>{chapter.imageDescription}</AppText>{chapter.content}</View>
        </View>)}
      </Animated.ScrollView>
    </View>
    {action ? <View style={[styles.chrome, { paddingBottom: Math.max(insets.bottom, 12), paddingTop: 12 }]}>{action}</View> : <View style={{ height: insets.bottom, backgroundColor: '#fff' }} />}
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' }, chrome: { paddingHorizontal: 20, backgroundColor: '#fff' },
  stage: { flex: 1, backgroundColor: '#f8f7f4', overflow: 'hidden' }, scroll: { flex: 1, zIndex: 5 },
  chapter: { justifyContent: 'flex-start', paddingHorizontal: 24, paddingVertical: 32 },
  copy: { gap: 12, maxWidth: 510, padding: 16, borderRadius: 16, backgroundColor: 'rgba(255,255,255,.94)' }, white: { color: '#241b34' },
  eyebrow: { color: '#7537eb', fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' },
  body: { color: '#51495e', lineHeight: 25 }, photoCaption: { color: '#655c70' },
  photo: { position: 'absolute', backgroundColor: '#e5e1db', borderRadius: 16, overflow: 'hidden', shadowColor: '#241b34', shadowOpacity: .16, shadowRadius: 20, shadowOffset: { width: 0, height: 12 }, elevation: 4 },
  scrim: { backgroundColor: 'rgba(255,255,255,.18)' },
});
