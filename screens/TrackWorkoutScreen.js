import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ScrollView, Alert, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#0F0F1A', card: '#1A1A2E', accent: '#FF6B35',
  text: '#FFFFFF', muted: '#9090A8', border: '#2A2A3E', green: '#4CAF50',
};

export default function TrackWorkoutScreen({ navigation, route }) {
  const { day, exercises } = route.params;

  const [completed, setCompleted] = useState(() => {
    const init = {};
    exercises.forEach(e => { init[e.id] = Array(e.sets).fill(false); });
    return init;
  });

  const toggle = (exId, i) => {
    setCompleted(prev => {
      const sets = [...prev[exId]];
      sets[i] = !sets[i];
      return { ...prev, [exId]: sets };
    });
  };

  const totalSets = exercises.reduce((a, e) => a + e.sets, 0);
  const doneSets  = Object.values(completed).flat().filter(Boolean).length;
  const pct       = totalSets > 0 ? doneSets / totalSets : 0;

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>{day}</Text>
        <Text style={s.counter}>{doneSets}/{totalSets} sets</Text>
      </View>

      <View style={s.progBarBg}>
        <View style={[s.progBarFill, { width: `${pct * 100}%` }]} />
      </View>
      <Text style={s.progLabel}>
        {pct === 1 ? '🎉 All sets done!' : `${Math.round(pct * 100)}% complete`}
      </Text>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
        {exercises.map(ex => {
          const sets    = completed[ex.id];
          const allDone = sets.every(Boolean);
          return (
            <View key={ex.id} style={[s.card, allDone && s.cardDone]}>
              <View style={s.cardHead}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.cardName, allDone && { color: C.green }]}>{ex.exerciseName}</Text>
                  <Text style={s.cardSub}>
                    {ex.sets} sets × {ex.reps} reps{ex.weight ? ` @ ${ex.weight}kg` : ''}
                  </Text>
                </View>
                {allDone && <Text style={{ fontSize: 22 }}>✅</Text>}
              </View>

              <View style={s.setsRow}>
                {sets.map((done, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[s.setBtn, done && s.setBtnDone]}
                    onPress={() => toggle(ex.id, i)}
                  >
                    <Text style={[s.setBtnTxt, done && s.setBtnTxtDone]}>
                      {done ? '✓' : `${i + 1}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {ex.notes ? <Text style={s.notes}>📝 {ex.notes}</Text> : null}
            </View>
          );
        })}
      </ScrollView>

      <View style={s.footer}>
        <TouchableOpacity
          style={[s.finishBtn, pct < 1 && { backgroundColor: '#2A1E18' }]}
          onPress={() => {
            const title = pct === 1 ? '🎉 Workout Complete!' : 'Finish Early?';
            const msg = `${doneSets}/${totalSets} sets completed.`;
            if (Platform.OS === 'web') {
              if (window.confirm(`${title}\n\n${msg}`)) navigation.goBack();
            } else {
              Alert.alert(title, msg, [
                { text: 'Back to Split', onPress: () => navigation.goBack() },
                { text: 'Keep Going', style: 'cancel' },
              ]);
            }
          }}
        >
          <Text style={s.finishBtnTxt}>
            {pct === 1 ? '🎉 Finish Workout' : `End Session (${doneSets}/${totalSets} done)`}
          </Text>
        </TouchableOpacity>
      </View>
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
  counter: { fontSize: 15, color: C.accent, fontWeight: 'bold' },
  progBarBg: { height: 5, backgroundColor: C.card, marginHorizontal: 16, borderRadius: 3 },
  progBarFill: { height: 5, backgroundColor: C.accent, borderRadius: 3 },
  progLabel: { textAlign: 'center', color: C.muted, fontSize: 13, marginTop: 6, marginBottom: 10 },
  card: {
    backgroundColor: C.card, borderRadius: 12, padding: 14,
    marginBottom: 12, borderWidth: 1, borderColor: C.border,
  },
  cardDone: { borderColor: C.green + '66', backgroundColor: '#162016' },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  cardName: { fontSize: 16, fontWeight: 'bold', color: C.text, marginBottom: 3 },
  cardSub: { fontSize: 13, color: C.muted },
  setsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  setBtn: {
    width: 46, height: 46, borderRadius: 23,
    backgroundColor: '#242436', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.border, marginRight: 8, marginBottom: 8,
  },
  setBtnDone: { backgroundColor: C.green, borderColor: C.green },
  setBtnTxt: { color: C.muted, fontSize: 15, fontWeight: 'bold' },
  setBtnTxtDone: { color: '#fff' },
  notes: { marginTop: 6, fontSize: 13, color: C.muted, fontStyle: 'italic' },
  footer: { padding: 16 },
  finishBtn: { backgroundColor: C.accent, paddingVertical: 16, borderRadius: 14, alignItems: 'center' },
  finishBtnTxt: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
