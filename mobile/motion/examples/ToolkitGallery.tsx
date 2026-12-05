import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppText, AppUIProvider, FormField, InsetGroup, InsetRow, MetricPair, PrimaryAction, StatusPill, StickySectionScreen } from '../src/ui';

function PropertyScreen() {
  const [amount, setAmount] = useState('180.00');
  const [supplier, setSupplier] = useState('Willow Plumbing');
  const [error, setError] = useState('');
  const save = () => {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || !supplier.trim()) { setError('Enter a supplier and a positive amount.'); return; }
    setError(''); Alert.alert('Example only', 'The form is valid. No expense has been saved.');
  };
  return <StickySectionScreen title="12 Willow Lane" eyebrow="Your property · England" subtitle="A clear view of the tenancy, the paperwork and the next step." introduction={<MetricPair first={{ label: 'Monthly rent', value: '£950' }} second={{ label: 'Open repairs', value: '1' }} />} action={<PrimaryAction label="Review example expense" onPress={save} />} sections={[
    { id: 'tenancy', title: 'Tenancy', accessory: <StatusPill label="On file" tone="success" />, content: <InsetGroup><InsetRow title="Emma Taylor" subtitle="Incoming tenant · example record" /><InsetRow title="Move-in checklist" value="2 of 6" onPress={() => Alert.alert('Example', 'Checklist navigation will connect in the app.')} /><InsetRow title="Tenancy agreement" subtitle="Prepared packs are purchased separately" last onPress={() => Alert.alert('Example', 'No document purchase is made.')} /></InsetGroup> },
    { id: 'compliance', title: 'Compliance', subtitle: 'Based on saved records', accessory: <StatusPill label="1 due soon" tone="warning" />, content: <InsetGroup><InsetRow title="Gas safety certificate" subtitle="Recorded expiry · 12 December" value="Due soon" /><InsetRow title="Electrical report" subtitle="Next inspection recorded" value="On file" /><InsetRow title="EPC" subtitle="Recorded rating C" value="On file" /><InsetRow title="Alarm checks" subtitle="Record at the incoming check-in" value="Pending" last /></InsetGroup> },
    { id: 'maintenance', title: 'Maintenance', content: <InsetGroup><InsetRow title="Kitchen tap repair" subtitle="Completion recorded · source receipt attached" value="£180" /><InsetRow title="Boiler service" subtitle="Source invoice attached" value="£145" /><InsetRow title="Inspection observations" subtitle="Review before finalising the report" last onPress={() => Alert.alert('Example', 'Inspection details will connect in the app.')} /></InsetGroup> },
    { id: 'expense', title: 'Record an expense', subtitle: 'Confirm the suggested details', content: <View style={{ gap: 16 }}><FormField label="Supplier" value={supplier} onChangeText={setSupplier} /><FormField label="Amount (£)" value={amount} keyboardType="decimal-pad" onChangeText={setAmount} errorText={error || undefined} /><AppText variant="caption" style={{ color: '#71687E' }}>Suggested category: repairs and maintenance. Review tax treatment before reporting.</AppText></View> },
    { id: 'history', title: 'Property history', content: <InsetGroup>{Array.from({ length: 5 }, (_, i) => <InsetRow key={i} title={['Receipt added', 'Repair completion recorded', 'Access arranged', 'Tenant message received', 'Inspection saved'][i]} subtitle="Dated example event · source retained" last={i === 4} />)}</InsetGroup> },
  ]} />;
}

/** Hide the native stack header when mounting this full-screen custom-header example. */
export default function ToolkitGallery() {
  return <SafeAreaProvider><AppUIProvider><PropertyScreen /></AppUIProvider></SafeAreaProvider>;
}
