import React, { useState } from 'react';
import { Alert, Button, ScrollView, Text, TextInput, View } from 'react-native';
import { NavigationContainer, useIsFocused, usePreventRemove } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MotionProvider, PropertySetup } from '../src';
import { useNavigationTransition } from '../src/navigation';

type Routes = { Properties: undefined; Property: undefined; Inspection: undefined; Expense: undefined; Photo: undefined; Complete: undefined };
const Stack = createNativeStackNavigator<Routes>();
const page = { padding: 24, gap: 18, backgroundColor: '#FBFAFC', flexGrow: 1 } as const;

function Properties({ navigation }: NativeStackScreenProps<Routes, 'Properties'>) {
  return <ScrollView contentContainerStyle={page}><Text style={{ fontSize: 27, fontWeight: '600' }}>Your properties.</Text><Text>Development navigation gallery. No customer records are connected.</Text><Button title="Open 12 Willow Lane" onPress={() => navigation.navigate('Property')} /></ScrollView>;
}
function Property({ navigation }: NativeStackScreenProps<Routes, 'Property'>) {
  const focused = useIsFocused();
  return <ScrollView contentContainerStyle={page}><PropertySetup step={3} active={focused} /><Text style={{ fontSize: 24 }}>12 Willow Lane</Text><Button title="Start example inspection" onPress={() => navigation.navigate('Inspection')} /><Button title="Add example expense in sheet" onPress={() => navigation.navigate('Expense')} /><Button title="Open photo viewer" onPress={() => navigation.navigate('Photo')} /></ScrollView>;
}
function Inspection({ navigation }: NativeStackScreenProps<Routes, 'Inspection'>) {
  const [notes, setNotes] = useState('');
  const [dirty, setDirty] = useState(false);
  usePreventRemove(dirty, ({ data }) => {
    Alert.alert('Keep your inspection notes?', 'This gallery has no persistence. Stay here, or discard the example notes.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard example', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });
  return <ScrollView contentContainerStyle={page}><Text style={{ fontSize: 24 }}>Bedroom inspection</Text><Text>Type a note, then use Back to test interruption and the unsaved-work guard.</Text><TextInput accessibilityLabel="Example inspection notes" multiline value={notes} onChangeText={value => { setNotes(value); setDirty(value.length > 0); }} placeholder="Record an observation…" style={{ minHeight: 130, borderWidth: 1, borderColor: '#DDD1EC', borderRadius: 14, padding: 16, fontSize: 16, textAlignVertical: 'top' }} /><Button title="Clear example notes" onPress={() => { setNotes(''); setDirty(false); }} /></ScrollView>;
}
function Expense({ navigation }: NativeStackScreenProps<Routes, 'Expense'>) {
  return <ScrollView contentContainerStyle={page}><Text style={{ fontSize: 24 }}>Review expense.</Text><Text>Willow Plumbing · £180 · example only</Text><Button title="Confirm example and show completion" onPress={() => { navigation.pop(); navigation.navigate('Complete'); }} /><Button title="Cancel" onPress={() => navigation.goBack()} /></ScrollView>;
}
function Photo({ navigation }: NativeStackScreenProps<Routes, 'Photo'>) {
  return <View style={[page, { alignItems: 'center', justifyContent: 'center' }]}><View style={{ width: '100%', height: 260, borderRadius: 20, backgroundColor: '#EEE6FA', justifyContent: 'center', alignItems: 'center' }}><Text>Inspection photograph placeholder</Text></View><Text>This example verifies presentation and dismissal; zoom and a real image source are not yet implemented.</Text><Button title="Close viewer" onPress={() => navigation.goBack()} /></View>;
}
function Complete({ navigation }: NativeStackScreenProps<Routes, 'Complete'>) {
  return <View style={[page, { justifyContent: 'center' }]}><Text style={{ fontSize: 27 }}>Example complete.</Text><Text>No expense was saved. This screen demonstrates the completion transition.</Text><Button title="Return to property" onPress={() => navigation.popTo('Property')} /></View>;
}
function Navigator() {
  const detail = useNavigationTransition('detail');
  const sheet = useNavigationTransition('sheet');
  const viewer = useNavigationTransition('viewer');
  const complete = useNavigationTransition('completion');
  return <Stack.Navigator screenOptions={detail}>
    <Stack.Screen name="Properties" component={Properties} />
    <Stack.Screen name="Property" component={Property} />
    <Stack.Screen name="Inspection" component={Inspection} />
    <Stack.Screen name="Expense" component={Expense} options={sheet} />
    <Stack.Screen name="Photo" component={Photo} options={viewer} />
    <Stack.Screen name="Complete" component={Complete} options={complete} />
  </Stack.Navigator>;
}

/** Standalone development root. Expo Router applications reuse the options, not this container. */
export default function NavigationGallery() {
  return <SafeAreaProvider><MotionProvider><NavigationContainer><Navigator /></NavigationContainer></MotionProvider></SafeAreaProvider>;
}
