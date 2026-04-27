import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  TextInput, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DAYS, EQUIPMENT_COLORS } from '../data/exercises';
import { addToSplit } from '../utils/storage';

const C = {
  bg: '#0F0F1A', card: '#1A1A2E', accent: '#FF6B35',
  text: '#FFFFFF', muted: '#9090A8', input: '#1E1E30', border: '#2A2A3E',
};

export default function AddExerciseScreen({ navigation, route }) {
  const { exercise } = route.params;
  const [day, setDay]       = useState('Monday');
  const [sets, setSets]     = useState('4');
  const [reps, setReps]     = useState('8');
  const [weight, setWeight] = useState('');
  const [notes, setNotes]   = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!sets || !reps) {
      Alert.alert('Missing Info', 'Please enter sets and reps.');
      return;
    }
    setSaving(true);
    await addToSplit({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscle: exercise.muscle,
      equipment: exercise.equipment,
      difficulty: exercise.difficulty,
      day,
      sets: parseInt(sets) || 3,
      reps: parseInt(reps) || 8,
      weight: weight ? parseFloat(weight) : null,
      notes,
    });
    setSaving(false);
    Alert.alert(
      '✅ Added!',
      `${exercise.name} added to ${day}.`,
      [
        { text: 'View My Split', onPress: () => navigation.navigate('MySplit') },
        { text: 'Add More',      onPress: () => navigation.navigate('ExerciseList') },
      ]
    );
  };

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>Add to Split</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={s.exCard}>
          <Text style={s.exName}>{exercise.name}</Text>
          <Text style={s.exDesc}>{exercise.description}</Text>
          <View style={{ flexDirection: 'row' }}>
            <View style={[s.tag, { backgroundColor: EQUIPMENT_COLORS[exercise.equipment] + '30', marginRight: 8 }]}>
              <Text style={[s.tagTxt, { color: EQUIPMENT_COLORS[exercise.equipment] }]}>{exercise.equipment}</Text>
            </View>
            <View style={s.tag}>
              <Text style={s.tagTxt}>{exercise.muscle}</Text>
            </View>
          </View>
        </View>

        <Text style={s.label}>Training Day</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 24 }}>
          {DAYS.map(d => (
            <TouchableOpacity
              key={d}
              style={[s.dayChip, day === d && s.dayChipOn]}
              onPress={() => setDay(d)}
            >
              <Text style={[s.dayTxt, day === d && s.dayTxtOn]}>{d.slice(0, 3)}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ flexDirection: 'row', marginBottom: 24 }}>
          {[
            { label: 'Sets',        val: sets,   set: setSets,     ph: '4' },
            { label: 'Reps',        val: reps,   set: setReps,     ph: '8' },
            { label: 'Weight (kg)', val: weight, set: setWeight,   ph: '—' },
          ].map(({ label, val, set, ph }, i, arr) => (
            <View key={label} style={{ flex: 1, marginRight: i < arr.length - 1 ? 12 : 0 }}>
              <Text style={s.label}>{label}</Text>
              <TextInput
                style={s.numInput}
                value={val}
                onChangeText={set}
                keyboardType="numeric"
                placeholder={ph}
                placeholderTextColor={C.muted}
              />
            </View>
          ))}
        </View>

        <Text style={s.label}>Coaching Notes</Text>
        <TextInput
          style={s.notesInput}
          value={notes}
          onChangeText={setNotes}
          placeholder="Any cues or reminders..."
          placeholderTextColor={C.muted}
          multiline
          numberOfLines={3}
        />

        <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
          <Text style={s.saveBtnTxt}>{saving ? 'Saving…' : 'Add to Split'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  back: { fontSize: 26, color: C.accent, fontWeight: 'bold' },
  title: { fontSize: 20, fontWeight: 'bold', color: C.text },
  exCard: {
    backgroundColor: C.card, borderRadius: 12, padding: 16,
    marginBottom: 24, borderWidth: 1, borderColor: C.border,
  },
  exName: { fontSize: 20, fontWeight: 'bold', color: C.text, marginBottom: 4 },
  exDesc: { fontSize: 14, color: C.muted, marginBottom: 12 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: '#242436' },
  tagTxt: { fontSize: 12, color: C.muted, fontWeight: '600' },
  label: { color: C.muted, fontSize: 12, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.6 },
  dayChip: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10,
    backgroundColor: C.card, marginRight: 8, borderWidth: 1, borderColor: C.border,
  },
  dayChipOn: { backgroundColor: C.accent, borderColor: C.accent },
  dayTxt: { color: C.muted, fontWeight: '600' },
  dayTxtOn: { color: '#fff' },
  numInput: {
    backgroundColor: C.input, color: C.text, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 12, fontSize: 16,
    textAlign: 'center', borderWidth: 1, borderColor: C.border,
  },
  notesInput: {
    backgroundColor: C.input, color: C.text, borderRadius: 10,
    padding: 12, fontSize: 14, borderWidth: 1, borderColor: C.border,
    marginBottom: 28, textAlignVertical: 'top', minHeight: 80,
  },
  saveBtn: { backgroundColor: C.accent, paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  saveBtnTxt: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});
