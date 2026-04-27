import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  TextInput, ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EXERCISES, MUSCLE_GROUPS, EQUIPMENT_COLORS } from '../data/exercises';
import { getFavourites, toggleFavourite } from '../utils/storage';

const C = {
  bg: '#0F0F1A', card: '#1A1A2E', accent: '#FF6B35',
  text: '#FFFFFF', muted: '#9090A8', border: '#2A2A3E',
};

const SORT_OPTIONS = ['Name A–Z', 'Name Z–A', 'Easiest First', 'Hardest First'];

export default function ExerciseListScreen({ navigation }) {
  const [search, setSearch]         = useState('');
  const [muscle, setMuscle]         = useState('All');
  const [sortBy, setSortBy]         = useState('Name A–Z');
  const [showSort, setShowSort]     = useState(false);
  const [favourites, setFavourites] = useState([]);
  const [favsOnly, setFavsOnly]     = useState(false);

  useEffect(() => { loadFavs(); }, []);
  useEffect(() => {
    const unsub = navigation.addListener('focus', loadFavs);
    return unsub;
  }, [navigation]);

  const loadFavs = async () => setFavourites(await getFavourites());

  const handleFav = async (id) => setFavourites(await toggleFavourite(id));

  const list = EXERCISES
    .filter(e => !favsOnly || favourites.includes(e.id))
    .filter(e => muscle === 'All' || e.muscle === muscle)
    .filter(e => e.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'Name A–Z')       return a.name.localeCompare(b.name);
      if (sortBy === 'Name Z–A')       return b.name.localeCompare(a.name);
      if (sortBy === 'Easiest First')  return a.difficulty - b.difficulty;
      if (sortBy === 'Hardest First')  return b.difficulty - a.difficulty;
      return 0;
    });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={s.card}
      onPress={() => navigation.navigate('AddExercise', { exercise: item })}
    >
      <View style={s.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={s.cardName}>{item.name}</Text>
          <Text style={s.cardDesc} numberOfLines={1}>{item.description}</Text>
        </View>
        <TouchableOpacity onPress={() => handleFav(item.id)} style={{ padding: 4 }}>
          <Text style={{ fontSize: 22 }}>{favourites.includes(item.id) ? '⭐' : '☆'}</Text>
        </TouchableOpacity>
      </View>
      <View style={s.cardBottom}>
        <View style={[s.tag, { backgroundColor: EQUIPMENT_COLORS[item.equipment] + '30' }]}>
          <Text style={[s.tagTxt, { color: EQUIPMENT_COLORS[item.equipment] }]}>{item.equipment}</Text>
        </View>
        <View style={s.tag}>
          <Text style={s.tagTxt}>{item.muscle}</Text>
        </View>
        <View style={s.dots}>
          {[1, 2, 3].map(d => (
            <View key={d} style={[s.dot, { backgroundColor: d <= item.difficulty ? C.accent : C.border }]} />
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={s.back}>←</Text>
        </TouchableOpacity>
        <Text style={s.title}>Exercise Library</Text>
        <TouchableOpacity onPress={() => navigation.navigate('MySplit')}>
          <Text style={s.splitLink}>My Split</Text>
        </TouchableOpacity>
      </View>

      <View style={s.searchWrap}>
        <TextInput
          style={s.search}
          placeholder="Search exercises..."
          placeholderTextColor={C.muted}
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingLeft: 16, marginBottom: 4 }}>
        {MUSCLE_GROUPS.map(m => (
          <TouchableOpacity
            key={m}
            style={[s.chip, muscle === m && s.chipOn]}
            onPress={() => setMuscle(m)}
          >
            <Text style={[s.chipTxt, muscle === m && s.chipTxtOn]}>{m}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={s.sortBar}>
        <Text style={s.countTxt}>{list.length} exercises</Text>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity
            style={[s.sortBtn, favsOnly && s.sortBtnOn, { marginRight: 8 }]}
            onPress={() => setFavsOnly(!favsOnly)}
          >
            <Text style={[s.sortBtnTxt, favsOnly && { color: '#fff' }]}>
              {favsOnly ? '⭐ Favs' : '☆ Favs'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.sortBtn} onPress={() => setShowSort(!showSort)}>
            <Text style={s.sortBtnTxt}>Sort: {sortBy} ▾</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showSort && (
        <View style={s.sortMenu}>
          {SORT_OPTIONS.map(opt => (
            <TouchableOpacity key={opt} style={s.sortOpt} onPress={() => { setSortBy(opt); setShowSort(false); }}>
              <Text style={[s.sortOptTxt, sortBy === opt && { color: C.accent }]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <FlatList
        data={list}
        keyExtractor={item => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingTop: 6 }}
      />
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
  splitLink: { fontSize: 14, color: C.accent, fontWeight: '600' },
  searchWrap: { paddingHorizontal: 16, marginBottom: 10 },
  search: {
    backgroundColor: '#1E1E30', color: C.text,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15,
  },
  chip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: C.card, marginRight: 8, borderWidth: 1, borderColor: C.border,
  },
  chipOn: { backgroundColor: C.accent, borderColor: C.accent },
  chipTxt: { color: C.muted, fontWeight: '600' },
  chipTxtOn: { color: '#fff' },
  sortBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 6,
  },
  countTxt: { color: C.muted, fontSize: 13 },
  sortBtn: {
    paddingHorizontal: 12, paddingVertical: 6,
    backgroundColor: C.card, borderRadius: 8, borderWidth: 1, borderColor: C.border,
  },
  sortBtnTxt: { color: C.text, fontSize: 13 },
  sortBtnOn: { backgroundColor: C.accent, borderColor: C.accent },
  sortMenu: {
    position: 'absolute', top: 148, right: 16, zIndex: 100,
    backgroundColor: '#1E1E30', borderRadius: 10, borderWidth: 1, borderColor: C.border,
  },
  sortOpt: { paddingHorizontal: 20, paddingVertical: 12 },
  sortOptTxt: { color: C.text, fontSize: 14 },
  card: {
    backgroundColor: C.card, borderRadius: 12, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: C.border,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  cardName: { fontSize: 16, fontWeight: 'bold', color: C.text, marginBottom: 2 },
  cardDesc: { fontSize: 13, color: C.muted },
  cardBottom: { flexDirection: 'row', alignItems: 'center' },
  tag: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6,
    backgroundColor: '#242436', marginRight: 8,
  },
  tagTxt: { fontSize: 12, color: C.muted, fontWeight: '600' },
  dots: { flexDirection: 'row', marginLeft: 'auto' },
  dot: { width: 10, height: 10, borderRadius: 5, marginLeft: 4 },
});
