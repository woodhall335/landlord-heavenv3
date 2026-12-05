import React, { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';

const MotionContext = createContext({ reduced: true, foreground: true });

/** Pass active=false from a screen's focus state as well as using this provider. */
export function MotionProvider({ children, reduceMotion = false }: PropsWithChildren<{ reduceMotion?: boolean }>) {
  const [systemReduced, setSystemReduced] = useState(true);
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  useEffect(() => {
    let mounted = true;
    let receivedEvent = false;
    const reduce = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      receivedEvent = true;
      setSystemReduced(value);
    });
    AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (mounted && !receivedEvent) setSystemReduced(value);
    }).catch(() => {});
    const app = AppState.addEventListener('change', value => setForeground(value === 'active'));
    return () => { mounted = false; reduce.remove(); app.remove(); };
  }, []);
  return <MotionContext.Provider value={{ reduced: systemReduced || reduceMotion, foreground }}>{children}</MotionContext.Provider>;
}
export function useMotionPermission(active = true) {
  const { reduced, foreground } = useContext(MotionContext);
  return { animate: active && foreground && !reduced };
}
/** Native navigation uses the reduction preference, independently of screen focus. */
export function useMotionPreferences() {
  return useContext(MotionContext);
}
