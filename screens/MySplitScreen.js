import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  FlatList, Alert, ScrollView, RefreshControl, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { getSplit, removeFromSplit, clearSplit } from '../utils/storage';
import { DAYS } from '../data/exercises';

const C = {
  bg: '#0F0F1A', card: '#1A1A2E', accent: '#FF6B35',
  text: '#FFFFFF', muted: '#9090A8', border: '#2A2A3E',
};

export default function MySplitScreen({ navigation }) {
  const [split, setSplit]         = useState([]);
  const [activeDay, setActiveDay] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => {
    getSplit().then(setSplit);
  }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    const data = await getSplit();
    setSplit(data);
    setRefreshing(false);
  };

  const confirm = (title, msg, onYes) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${msg}`)) onYes();
    } else {
      Alert.alert(title, msg, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'OK', style: 'destructive', onPress: onYes },
      ]);
    }
  };

  const handleDelete = (id, name) => {
    confirm('Remove Exercise', `Remove ${name}?`, async () => {
      setSplit(await removeFromSplit(id));
    });
  };

  const handleClearAll = () => {
    confirm('Clear All', `Remove all ${split.length} exercises from your split?`, async () => {
      setSplit(await clearSplit());
    });
  };

  const days = ['All', ...DAYS];
  const dayCount = (d) => split.filter(e => e.day === d).length;
  const shown = activeDay === 'All' ? split : split.filter(e => e.day === activeDay);

  const renderItem = ({ item }) => (
    <View style={s.card}>
      <View style={{ flex: 1 }}>
        <Text style={s.cardName}>{item.exerciseName}</Text>
        <Text style={s.cardSub}>{item.muscle} · {item.equipment}</Text>
        <View style={s.statsRow}>
          {[
            { val: item.sets,                lbl: 'Sets' },
            { val: item.reps,                lbl: 'Reps' },
            ...(item.weight ? [{ val: `${item.weight}kg`, lbl: 'Weight' }] : []),
          ].map(({ val, lbl }, i, arr) => (
            <React.Fragment key={lbl}>
              <View style={s.stat}>
                <Text style={s.statNum}>{val}</Text>
                <Text style={s.statLbl}>{lbl}</Text>
              </View>
              {i < arr.length - 1 && <View style={s.divider} />}
            </React.Fragment>
          ))}
        </View>
        {activeDay === 'All' && (
          <View style={s.dayBadge}>
            <Text style={s.dayBadgeTxt}>{item.day}</Text>
          </View>
        )}
      </View>
      <TouchableOpacity onPress={() => handleDelete(item.id, item.exerciseName)} style={s.deleteBtn}>
        <Text style={s.deleteBtnTxt}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>My Split</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {split.length > 0 && (
            <TouchableOpacity onPress={handleClearAll} style={{ marginRight: 14 }}>
              <Text style={s.clearLink}>Clear All</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={() => navigation.navigate('ExerciseList')}>
            <Text style={s.addLink}>+ Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.statsCard}>
        {[
          { val: split.length,                                          lbl: 'Exercises' },
          { val: DAYS.filter(d => dayCount(d) > 0).length,             lbl: 'Active Days' },
          { val: split.reduce((a, e) => a + e.sets, 0),                lbl: 'Total Sets' },
        ].map(({ val, lbl }) => (
          <View key={lbl} style={s.statBox}>
            <Text style={s.statBig}>{val}</Text>
            <Text style={s.statSmall}>{lbl}</Text>
          </View>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingLeft: 16, marginBottom: 10 }}>
        {days.map(d => {
          const cnt = d === 'All' ? split.length : dayCount(d);
          return (
            <TouchableOpacity
              key={d}
              style={[s.chip, activeDay === d && s.chipOn]}
              onPress={() => setActiveDay(d)}
            >
              <Text style={[s.chipTxt, activeDay === d && s.chipTxtOn]}>
                {d === 'All' ? 'All' : d.slice(0, 3)}
              </Text>
              {cnt > 0 && (
                <View style={[s.badge, activeDay === d && s.badgeOn]}>
                  <Text style={s.badgeTxt}>{cnt}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {activeDay !== 'All' && shown.length > 0 && (
        <TouchableOpacity
          style={s.trackBtn}
          onPress={() => navigation.navigate('TrackWorkout', { day: activeDay, exercises: shown })}
        >
          <Text style={s.trackBtnTxt}>▶  Start {activeDay} Workout</Text>
        </TouchableOpacity>
      )}

      <View style={{ flex: 1 }}>
        {split.length === 0 ? (
          <View style={s.empty}>
            <Text style={{ fontSize: 52, marginBottom: 12 }}>📋</Text>
            <Text style={s.emptyTitle}>No exercises yet</Text>
            <Text style={s.emptyText}>Browse the library and add exercises to your split</Text>
            <TouchableOpacity style={s.emptyBtn} onPress={() => navigation.navigate('ExerciseList')}>
              <Text style={s.emptyBtnTxt}>Browse Exercises</Text>
            </TouchableOpacity>
          </View>
        ) : shown.length === 0 ? (
          <View style={s.empty}>
            <Text style={{ fontSize: 52, marginBottom: 12 }}>🗓</Text>
            <Text style={s.emptyTitle}>Rest day</Text>
            <Text style={s.emptyText}>No exercises planned for {activeDay}</Text>
          </View>
        ) : (
          <FlatList
            data={shown}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{ padding: 16 }}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#FF6B35" colors={['#FF6B35']} />
            }
          />
        )}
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
  addLink: { fontSize: 15, color: C.accent, fontWeight: '600' },
  clearLink: { fontSize: 14, color: '#FF4444', fontWeight: '600' },
  deleteBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: '#3A1A1A', alignItems: 'center', justifyContent: 'center',
    marginLeft: 8, borderWidth: 1, borderColor: '#5A2A2A',
  },
  deleteBtnTxt: { color: '#FF6666', fontSize: 16, fontWeight: 'bold' },
  statsCard: {
    flexDirection: 'row', backgroundColor: C.card,
    marginHorizontal: 16, marginBottom: 14, borderRadius: 12,
    padding: 16, borderWidth: 1, borderColor: C.border,
  },
  statBox: { flex: 1, alignItems: 'center' },
  statBig: { fontSize: 28, fontWeight: 'bold', color: C.accent },
  statSmall: { fontSize: 12, color: C.muted, marginTop: 2 },
  chip: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: C.card, marginRight: 8, borderWidth: 1, borderColor: C.border,
  },
  chipOn: { backgroundColor: C.accent, borderColor: C.accent },
  chipTxt: { color: C.muted, fontWeight: '600' },
  chipTxtOn: { color: '#fff' },
  badge: { backgroundColor: C.border, borderRadius: 10, paddingHorizontal: 6, marginLeft: 4 },
  badgeOn: { backgroundColor: 'rgba(255,255,255,0.3)' },
  badgeTxt: { color: C.text, fontSize: 11, fontWeight: 'bold' },
  trackBtn: {
    backgroundColor: C.accent, marginHorizontal: 16, marginBottom: 10,
    paddingVertical: 12, borderRadius: 10, alignItems: 'center',
  },
  trackBtnTxt: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  card: {
    backgroundColor: C.card, borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: C.border,
    flexDirection: 'row', alignItems: 'center',
  },
  cardName: { fontSize: 16, fontWeight: 'bold', color: C.text, marginBottom: 2 },
  cardSub: { fontSize: 13, color: C.muted, marginBottom: 10 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { alignItems: 'center', minWidth: 52 },
  statNum: { fontSize: 18, fontWeight: 'bold', color: C.accent },
  statLbl: { fontSize: 11, color: C.muted },
  divider: { width: 1, height: 28, backgroundColor: C.border, marginHorizontal: 8 },
  dayBadge: {
    marginTop: 8, backgroundColor: '#1E1E30', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
    borderWidth: 1, borderColor: C.border,
  },
  dayBadgeTxt: { color: C.muted, fontSize: 12, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', color: C.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: C.muted, textAlign: 'center', marginBottom: 24 },
  emptyBtn: { backgroundColor: C.accent, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 10 },
  emptyBtnTxt: { color: '#fff', fontWeight: 'bold' },
});
