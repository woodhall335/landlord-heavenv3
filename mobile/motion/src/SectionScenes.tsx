import React from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { AppText } from './ui';
import { useMotionPreferences } from './preferences';
import { documentSceneState, inspectionSceneState, receiptSceneState } from './section-scenes';

type SceneProps = { progress: SharedValue<number>; width: number; height: number };
/** Decorative scene; the containing page supplies the actual inspection workflow. */
export function InspectionEvidenceScene({ progress, width, height, roomImage, detailImage, room = 'Living room' }: SceneProps & { roomImage: ImageSourcePropType; detailImage?: ImageSourcePropType; room?: string }) {
  const { reduced } = useMotionPreferences();
  const main = useAnimatedStyle(() => { const s = inspectionSceneState(progress.value, reduced); return { transform: [{ translateY: s.photoY }, { scale: s.photoScale }] }; });
  const detail = useAnimatedStyle(() => { const s = inspectionSceneState(progress.value, reduced); return { opacity: s.detail, transform: [{ translateX: (1 - s.detail) * 25 }] }; });
  const notes = useAnimatedStyle(() => { const s = inspectionSceneState(progress.value, reduced); return { opacity: s.firstNote, transform: [{ translateY: (1 - s.firstNote) * 18 }] }; });
  const second = useAnimatedStyle(() => ({ opacity: inspectionSceneState(progress.value, reduced).secondNote }));
  return <View accessible accessibilityLabel={`${room}: photographs and condition notes, visual demonstration.`} style={{ width, height }}>
    <Animated.View style={[s.room, { left: width * .04, top: height * .08, width: width * .92, height: height * .47 }, main]}><Image source={roomImage} style={StyleSheet.absoluteFill} resizeMode="cover" /></Animated.View>
    {detailImage ? <Animated.View style={[s.room, s.detail, { left: width * .62, top: height * .43, width: width * .34, height: height * .28 }, detail]}><Image source={detailImage} style={StyleSheet.absoluteFill} resizeMode="cover" /></Animated.View> : null}
    <Animated.View style={[s.card, { left: width * .04, top: height * .61, width: width * .72 }, notes]}><AppText style={s.kicker}>INSPECTION RECORD</AppText><AppText variant="headline">{room}</AppText><AppText style={s.line}>Condition recorded</AppText><Animated.View style={second}><AppText style={s.line}>Photos and notes attached</AppText></Animated.View></Animated.View>
  </View>;
}

export function ReceiptExtractionScene({ progress, width, height, supplier, amount, category }: SceneProps & { supplier: string; amount: string; category: string }) {
  const { reduced } = useMotionPreferences();
  const scan = useAnimatedStyle(() => { const v = receiptSceneState(progress.value, reduced); return { opacity: v.scanOpacity, transform: [{ translateY: v.scan * height * .62 }] }; });
  const result = useAnimatedStyle(() => { const v = receiptSceneState(progress.value, reduced); return { opacity: v.result, transform: [{ translateX: (1 - v.result) * 35 }] }; });
  return <View accessible accessibilityLabel={`Receipt review demonstration: ${supplier}, ${amount}, ${category}.`} style={{ width, height }}>
    <View style={[s.paper, { left: width * .07, top: height * .10, width: width * .48, height: height * .69, transform: [{ rotate: '-4deg' }] }]}><AppText style={s.kicker}>EXAMPLE RECEIPT</AppText><AppText variant="headline">{supplier}</AppText><View style={s.rule} /><AppText style={s.line}>Repair and labour</AppText><AppText variant="title">{amount}</AppText><View style={s.rule} /><AppText style={s.caption}>Keep your original receipt.</AppText><Animated.View style={[s.scan, scan]} /></View>
    <Animated.View style={[s.card, { left: width * .37, top: height * .43, width: width * .60 }, result]}><AppText style={s.kicker}>REVIEW DETAILS</AppText><AppText variant="title">{amount}</AppText><AppText style={s.line}>{supplier}</AppText><AppText style={s.line}>{category}</AppText><AppText style={s.caption}>Check before saving</AppText></Animated.View>
  </View>;
}

function FilingPaper({ index, label, progress, width, height, reduced }: SceneProps & { index: number; label: string; reduced: boolean }) {
  const motion = useAnimatedStyle(() => { const v = documentSceneState(progress.value, reduced).filing; const fromX = [.10, .35, .60][index]; const fromY = [.04, .10, .16][index]; const angle = [-12, 2, 13][index]; return { left: width * (fromX + (.29 + index * .035 - fromX) * v), top: height * (fromY + (.28 + index * .025 - fromY) * v), transform: [{ rotate: `${angle * (1 - v) + (index - 1) * 3 * v}deg` }] }; });
  return <Animated.View style={[s.paper, { width: width * .31, height: height * .50, zIndex: 2 }, motion]}><AppText style={s.kicker}>DOCUMENT</AppText><AppText style={s.line}>{label}</AppText><View style={s.rule} /><View style={s.rule} /><View style={s.rule} /></Animated.View>;
}
export function DocumentFilingScene({ progress, width, height, propertyLabel, documents = ['Inventory', 'Certificates', 'Tenancy'] }: SceneProps & { propertyLabel: string; documents?: readonly string[] }) {
  const { reduced } = useMotionPreferences();
  const folder = useAnimatedStyle(() => ({ opacity: documentSceneState(progress.value, reduced).folder }));
  const label = useAnimatedStyle(() => ({ opacity: documentSceneState(progress.value, reduced).label }));
  return <View accessible accessibilityLabel={`Document organisation demonstration: ${propertyLabel}.`} style={{ width, height }}>
    <Animated.View style={[s.folderBack, { left: width * .07, top: height * .40, width: width * .86, height: height * .46 }, folder]} />
    {documents.slice(0, 3).map((title, index) => <FilingPaper key={`${index}-${title}`} index={index} label={title} progress={progress} width={width} height={height} reduced={reduced} />)}
    <Animated.View style={[s.folderFront, { left: width * .07, top: height * .60, width: width * .86, height: height * .30 }, folder]}><Animated.View style={label}><AppText variant="headline">{propertyLabel}</AppText><AppText style={s.caption}>Records organised by property</AppText></Animated.View></Animated.View>
  </View>;
}

const s = StyleSheet.create({
  room: { position: 'absolute', borderRadius: 16, overflow: 'hidden', backgroundColor: '#eeeae3' }, detail: { zIndex: 2, borderWidth: 4, borderColor: '#fff' },
  card: { position: 'absolute', zIndex: 3, backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 9, shadowColor: '#2b2033', shadowOpacity: .08, shadowOffset: { width: 0, height: 12 }, shadowRadius: 24, elevation: 3 },
  paper: { position: 'absolute', backgroundColor: '#fffdf8', padding: 14, gap: 14, borderRadius: 5, shadowColor: '#3a2b30', shadowOpacity: .10, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 2, overflow: 'hidden' },
  kicker: { fontSize: 9, letterSpacing: 1.2, color: '#9678b1' }, line: { fontSize: 13, color: '#62566d' }, caption: { fontSize: 10, lineHeight: 16, color: '#94849f' }, rule: { height: 1, backgroundColor: '#e8e2d9', width: '88%' },
  scan: { position: 'absolute', top: 4, left: 6, right: 6, height: 2, backgroundColor: '#a07ac9' }, folderBack: { position: 'absolute', borderRadius: 14, backgroundColor: '#d9c8ee', zIndex: 1 }, folderFront: { position: 'absolute', borderRadius: 14, backgroundColor: '#ebdff8', padding: 22, justifyContent: 'center', zIndex: 3 },
});
