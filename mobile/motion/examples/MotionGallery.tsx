import React, { useState } from 'react';
import { Button, ScrollView, Text, View } from 'react-native';
import { EmptyProperty, HeavenActivity, InspectionProgress, MotionPressable, MotionProvider, MotionReveal, PropertySetup, ReceiptJourney, type HeavenState, type ReceiptStage } from '../src';
import { ActivityDots, AnimatedAmount, AnimatedTabs, AsyncActionButton, ExpandablePanel, FeedbackBanner, InlineValidation, LoadingSkeleton, RefreshFeedback, StepIndicator, TransferStatus } from '../src';

function Gallery() {
  const [voice, setVoice] = useState<HeavenState>('idle');
  const [receipt, setReceipt] = useState<ReceiptStage>('captured');
  const [items, setItems] = useState(0);
  const [finalised, setFinalised] = useState(false);
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(0);
  const [upload, setUpload] = useState(0);
  const [failure, setFailure] = useState(false);
  return <ScrollView contentContainerStyle={{ padding: 24, gap: 20, backgroundColor: '#FBFAFC' }}>
    <Text style={{ fontSize: 25, color: '#241B36', fontWeight: '600' }}>Landlord Heaven motion</Text>
    <Text>Development examples only. No microphone, uploads or records are connected.</Text>
    <Text style={{ fontSize: 20, fontWeight: '600' }}>Loading and feedback</Text>
    <Button title={loading ? 'Show loaded example' : 'Show skeleton examples'} onPress={() => setLoading(value => !value)} />
    {loading ? <View style={{ gap: 30 }}><LoadingSkeleton variant="dashboard" /><LoadingSkeleton variant="property" /><LoadingSkeleton variant="document" /></View> : <FeedbackBanner kind="success" message="Example records loaded" />}
    <ActivityDots label="Checking example records" />
    <AsyncActionButton status={busy ? 'loading' : 'idle'} label="Save example expense" onPress={() => setBusy(true)} />
    <Button title="Confirm example save" onPress={() => setBusy(false)} />
    <TransferStatus status={upload === 100 ? 'complete' : upload === 0 ? 'idle' : 'uploading'} progress={upload / 100} label="Example inspection photo" />
    <Button title="Advance sample upload" onPress={() => setUpload(value => value >= 100 ? 0 : value + 25)} />
    <RefreshFeedback refreshing={loading} />
    <FeedbackBanner kind={failure ? 'error' : 'success'} message={failure ? 'Unable to save. Your changes are retained.' : 'Example save confirmed'} onRetry={failure ? () => setFailure(false) : undefined} />
    <Button title="Show recoverable error" onPress={() => setFailure(true)} />
    <FeedbackBanner kind="offline" message="Offline. Inspection drafts stay on this device." />
    <InlineValidation status={failure ? 'error' : 'valid'} message={failure ? 'Enter a positive amount.' : 'Amount entered correctly.'} />
    <AnimatedAmount value={selected ? 325 : 145} />
    <AnimatedTabs labels={['Overview', 'Documents', 'Repairs']} selected={selected} onSelect={setSelected} />
    <StepIndicator labels={['Details', 'Checks', 'Review']} current={selected} />
    <ExpandablePanel title="Repair details" expanded={visible} onToggle={() => setVisible(value => !value)}><Text>Completed repair, confirmed invoice and source document.</Text></ExpandablePanel>
    <Text style={{ fontSize: 20, fontWeight: '600' }}>Signature illustrations</Text>
    <HeavenActivity state={voice} level={voice === 'listening' || voice === 'speaking' ? 0.5 : 0} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{(['idle','listening','thinking','speaking','error'] as HeavenState[]).map(value => <Button key={value} title={value} onPress={() => setVoice(value)} />)}</View>
    <ReceiptJourney stage={receipt} />
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{(['captured','processing','review','saved'] as ReceiptStage[]).map(value => <Button key={value} title={value} onPress={() => setReceipt(value)} />)}</View>
    <InspectionProgress completed={items} total={3} finalised={finalised} />
    <Button title="Record example item" onPress={() => { setItems(value => Math.min(3, value + 1)); setFinalised(false); }} />
    <Button title="Finalise example report" disabled={items !== 3} onPress={() => setFinalised(true)} />
    <PropertySetup step={step} />
    <Button title="Advance example setup" onPress={() => setStep(value => (value + 1) % 4)} />
    <EmptyProperty />
    <MotionPressable accessibilityRole="button" accessibilityLabel="Toggle example details" onPress={() => setVisible(value => !value)} style={{ backgroundColor: '#7435E8', borderRadius: 12, padding: 16 }}><Text style={{ color: '#FFFFFF' }}>Toggle details</Text></MotionPressable>
    <MotionReveal visible={visible}><Text>Example details are ready to review.</Text></MotionReveal>
  </ScrollView>;
}

export default function MotionGallery() {
  return <MotionProvider><Gallery /></MotionProvider>;
}
