import React, { useMemo, type PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useMotionPreferences } from './preferences';
import { coverPullbackGeometry, samplePullback, type RevealRect, type RevealSize } from './shared-element';

/** Put inside a clipped, stationary stage. The same child remains mounted throughout the reveal. */
export function SharedElementReveal({ children, stage, frame, element, scroll, start = 0, end }: PropsWithChildren<{ stage: RevealSize; frame: RevealRect; element: RevealRect; scroll: SharedValue<number>; start?: number; end: number }>) {
  const { reduced } = useMotionPreferences();
  const geometry = useMemo(() => coverPullbackGeometry(stage, frame, element), [stage.width, stage.height, frame.x, frame.y, frame.width, frame.height, element.x, element.y, element.width, element.height]);
  const validRange = Number.isFinite(start) && Number.isFinite(end) && end > start;
  const animated = useAnimatedStyle(() => {
    const value = samplePullback(geometry, validRange ? (scroll.value - start) / (end - start) : 1, reduced || !validRange);
    return { transform: [{ translateX: value.translateX }, { translateY: value.translateY }, { scale: value.scale }] };
  });
  return <Animated.View style={[styles.frame, { left: frame.x, top: frame.y, width: frame.width, height: frame.height }, animated]}>{children}</Animated.View>;
}
const styles = StyleSheet.create({ frame: { position: 'absolute' } });
