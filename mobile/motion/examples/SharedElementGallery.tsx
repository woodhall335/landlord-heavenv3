import React, { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, { useAnimatedScrollHandler, useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppText, AppUIProvider, DocumentFilingScene, InspectionEvidenceScene, ReceiptExtractionScene, SharedElementReveal, sharedElementPresets, type RevealRect, type SharedElementPreset } from '../src';

const emptyRect = { x: 0, y: 0, width: 0, height: 0 };
function GalleryScreen() {
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [element, setElement] = useState<RevealRect>(emptyRect);
  const [section, setSection] = useState<SharedElementPreset>('property');
  const scroll = useSharedValue(0);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const progress = useDerivedValue(() => scroll.value / Math.max(1, stage.height));
  const onScroll = useAnimatedScrollHandler(e => { scroll.value = e.contentOffset.y; });
  const preset = sharedElementPresets.find(n => n.id === section)!;
  const frameWidth = Math.min(240, stage.width * .58, stage.height * .34);
  const frame = { x: (stage.width - frameWidth) / 2, y: (stage.height - frameWidth * 2.1) / 2, width: frameWidth, height: frameWidth * 2.1 };
  const measureElement = (e: LayoutChangeEvent) => setElement(e.nativeEvent.layout);
  return <SafeAreaView style={s.screen}>
    <View style={s.header}><AppText variant="headline">Landlord Heaven</AppText><AppText variant="caption">Scroll to build this section’s scene</AppText></View>
    <View style={s.picker}>{sharedElementPresets.map(p => <Pressable key={p.id} accessibilityRole="button" accessibilityState={{ selected: section === p.id }} onPress={() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); scroll.value = 0; setSection(p.id); setElement(emptyRect); }} style={[s.choice, section === p.id && s.selected]}><AppText variant="caption">{p.label}</AppText></Pressable>)}</View>
    <View style={s.stage} onLayout={e => setStage(e.nativeEvent.layout)}>
      {stage.width > 0 && stage.height > 0 && section === 'property' ? <SharedElementReveal stage={stage} frame={frame} element={element} scroll={scroll} start={0} end={stage.height}>
        <View style={s.phone}>
          <AppText style={s.brand}>LANDLORD HEAVEN</AppText><AppText variant="headline">{preset.label}</AppText>
          {section === 'property' || section === 'inspection' ? <Image key={section} onLayout={measureElement} source={section === 'property' ? require('../assets/photo-story/english-home.jpg') : require('../assets/photo-story/living-room.jpg')} style={s.focus} /> : <View key={section} onLayout={measureElement} style={[s.focus, s.paper]}><AppText style={s.brand}>{section === 'expense' ? 'REPAIR INVOICE' : 'PROPERTY RECORD'}</AppText><AppText variant="headline">{section === 'expense' ? '£185.00' : 'Inventory'}</AppText><AppText style={{ fontSize: 10 }}>{section === 'expense' ? 'Boiler repair · example' : '24 Willow Road · example'}</AppText></View>}
          <AppText style={{ fontSize: 13 }}>{preset.title}</AppText><AppText style={{ fontSize: 11, color: '#746780' }}>{preset.description}</AppText>
        </View>
      </SharedElementReveal> : null}
      {section === 'inspection' ? <InspectionEvidenceScene progress={progress} width={stage.width} height={stage.height} roomImage={require('../assets/photo-story/living-room.jpg')} detailImage={require('../assets/photo-story/kitchen.jpg')} /> : null}
      {section === 'expense' ? <ReceiptExtractionScene progress={progress} width={stage.width} height={stage.height} supplier="Northside Heating" amount="£185.00" category="Repairs" /> : null}
      {section === 'documents' ? <DocumentFilingScene progress={progress} width={stage.width} height={stage.height} propertyLabel="24 Willow Road" /> : null}
      <Animated.ScrollView ref={scrollRef} style={StyleSheet.absoluteFill} onScroll={onScroll} scrollEventThrottle={16} contentInsetAdjustmentBehavior="never" contentContainerStyle={{ height: Math.max(1, stage.height * 2.5) }} accessibilityLabel={`${preset.label} motion demonstration`} />
    </View>
    <AppText variant="caption" style={s.caption}>Concept records · no changes are saved</AppText>
  </SafeAreaView>;
}
/** Standalone development root. Physical-device verification remains required. */
export function SharedElementGallery() { return <SafeAreaProvider><AppUIProvider><GalleryScreen /></AppUIProvider></SafeAreaProvider>; }
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' }, header: { gap: 6, padding: 20 }, picker: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 16, paddingBottom: 12 },
  choice: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 12, borderRadius: 22 }, selected: { backgroundColor: '#f0e9f9' },
  stage: { flex: 1, overflow: 'hidden', backgroundColor: '#faf9f7' }, phone: { flex: 1, padding: 15, gap: 14, backgroundColor: '#faf9fc', borderWidth: 5, borderColor: '#28232e', borderRadius: 28, overflow: 'hidden' },
  brand: { fontSize: 8, letterSpacing: 1, color: '#8b6fa9' }, focus: { width: '100%', height: 110, borderRadius: 10 }, paper: { justifyContent: 'center', padding: 12, gap: 9, backgroundColor: '#fffdf5' }, caption: { padding: 16, color: '#8a7b96' },
});
