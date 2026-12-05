import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { motion } from './tokens';
import { useMotionPreferences } from './preferences';

export type TransitionKind = 'detail' | 'sheet' | 'viewer' | 'completion';

/** Native-stack options usable from React Navigation or an Expo Router Stack.Screen. */
export function navigationTransition(kind: TransitionKind, reducedMotion: boolean): NativeStackNavigationOptions {
  const base: NativeStackNavigationOptions = {
    headerStyle: { backgroundColor: motion.color.white },
    headerTintColor: motion.color.ink,
    headerShadowVisible: false,
    contentStyle: { backgroundColor: '#FBFAFC' },
    gestureEnabled: true,
  };
  switch (kind) {
    case 'sheet': return { ...base, presentation: 'formSheet', animation: reducedMotion ? 'none' : 'slide_from_bottom', sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 0.95], sheetInitialDetentIndex: 0 };
    case 'viewer': return { ...base, presentation: 'fullScreenModal', animation: reducedMotion ? 'none' : 'fade', animationDuration: motion.duration.settle };
    case 'completion': return { ...base, presentation: 'card', animation: reducedMotion ? 'none' : 'fade', animationDuration: motion.duration.settle, animationTypeForReplace: 'push' };
    default: return { ...base, presentation: 'card', animation: reducedMotion ? 'none' : 'default' };
  }
}

export function useNavigationTransition(kind: TransitionKind): NativeStackNavigationOptions {
  const { reduced } = useMotionPreferences();
  return navigationTransition(kind, reduced);
}
