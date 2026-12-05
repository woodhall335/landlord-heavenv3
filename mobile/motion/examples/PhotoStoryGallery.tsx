import React from 'react';
import { Image, View, type ViewStyle } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppText, AppUIProvider, PhotoStoryScreen, PrimaryAction, type PhotoChapter } from '../src';

const surface: ViewStyle = { flex: 1, backgroundColor: '#fff', padding: 14, gap: 10 };
const small = { fontSize: 10, color: '#726080' };
function PropertyVisual() { return <View style={[surface, { borderWidth: 5, borderColor: '#29232f', borderRadius: 22 }]}><AppText style={{ ...small, color: '#7537eb' }}>LANDLORD HEAVEN</AppText><AppText variant="headline">Your homes. At a glance.</AppText><Image source={require('../assets/photo-story/english-home.jpg')} style={{ width: '100%', height: 85, borderRadius: 8 }} /><AppText style={{ fontSize: 14 }}>24 Willow Road</AppText><AppText style={small}>Rent this month</AppText><AppText variant="title">£1,250</AppText><AppText style={small}>Next inspection · 18 December</AppText></View>; }
function ComplianceVisual() { return <View style={surface}><AppText style={{ ...small, color: '#7537eb' }}>COMPLIANCE</AppText><AppText variant="headline">Know what’s next.</AppText><AppText style={{ fontSize: 13 }}>Gas safety record</AppText><AppText style={small}>Due 18 December · 24 Willow Road</AppText></View>; }
function ExpenseVisual() { return <View style={[surface, { justifyContent: 'center', gap: 6 }]}><AppText style={{ ...small, color: '#8a68b2' }}>READY TO REVIEW</AppText><AppText style={{ fontSize: 15, fontWeight: '600' }}>Boiler repair · £185</AppText><AppText style={small}>Northside Heating · 24 Willow Road</AppText></View>; }
function AskVisual() { return <View style={[surface, { justifyContent: 'center', gap: 5 }]}><AppText style={{ ...small, color: '#7537eb' }}>ASK HEAVEN</AppText><AppText style={{ fontSize: 14, fontWeight: '600' }}>“What needs my attention?”</AppText></View>; }
const chapters: PhotoChapter[] = [
  { id: 'idea', image: require('../assets/photo-story/english-home.jpg'), imageDescription: 'App concept · example records.', eyebrow: 'Landlord Heaven', title: 'Your property. In perspective.', description: 'All your property records, calmly connected.' },
  { id: 'property', visual: <PropertyVisual />, imageDescription: 'Property dashboard concept.', effect: 'rise', eyebrow: 'Your property', title: 'Everything in its place.', description: 'Your property records, together.' },
  { id: 'compliance', visual: <ComplianceVisual />, imageDescription: 'Example reminder.', effect: 'rise', eyebrow: 'Compliance', title: 'Stay one step ahead.', description: 'Keep certificates together. See what’s due.' },
  { id: 'expenses', visual: <ExpenseVisual />, imageDescription: 'Example invoice details.', effect: 'slide', eyebrow: 'Expenses', title: 'Paperwork. Taken care of.', description: 'Scan a receipt. Check it. Save it to the right home.' },
  { id: 'ask', visual: <AskVisual />, imageDescription: 'Ask Heaven concept.', effect: 'zoom', eyebrow: 'Ask Heaven', title: 'Help, when you need it.', description: 'Ask Heaven about the records you keep.' },
];

/** Development root. Host inside the app provider instead when integrating; hide any duplicate stack header. */
export function PhotoStoryGallery({ onContinue }: { onContinue: () => void }) {
  return <SafeAreaProvider><AppUIProvider><PhotoStoryScreen chapters={chapters} header={<View style={{ paddingVertical: 16 }}><AppText variant="headline">Landlord Heaven</AppText></View>} action={<PrimaryAction label="Continue" onPress={onContinue} />} /></AppUIProvider></SafeAreaProvider>;
}
