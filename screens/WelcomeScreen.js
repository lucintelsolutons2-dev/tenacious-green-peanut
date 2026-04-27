import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const C = {
  bg: '#0F0F1A', card: '#1A1A2E', accent: '#FF6B35',
  text: '#FFFFFF', muted: '#9090A8', border: '#2A2A3E',
};

export default function WelcomeScreen({ navigation }) {
  const features = [
    { icon: '📋', text: 'Browse 40+ exercises by muscle group' },
    { icon: '📅', text: 'Build a personalised 7-day split' },
    { icon: '✅', text: 'Track sets live during your workout' },
    { icon: '⭐', text: 'Favourite your go-to exercises' },
  ];

  return (
    <SafeAreaView style={s.container}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.logo}>
          <Text style={{ fontSize: 52 }}>💪</Text>
        </View>
        <Text style={s.title}>GymSplit</Text>
        <Text style={s.sub}>Build your perfect workout split</Text>

        <View style={s.features}>
          {features.map((f, i) => (
            <View key={i} style={s.feature}>
              <Text style={{ fontSize: 22, marginRight: 12 }}>{f.icon}</Text>
              <Text style={s.featureText}>{f.text}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity style={s.primary} onPress={() => navigation.navigate('ExerciseList')}>
          <Text style={s.primaryText}>Browse Exercises</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.secondary} onPress={() => navigation.navigate('MySplit')}>
          <Text style={s.secondaryText}>View My Split</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  scroll: { alignItems: 'center', padding: 28 },
  logo: {
    width: 110, height: 110, borderRadius: 55, backgroundColor: C.accent,
    alignItems: 'center', justifyContent: 'center', marginTop: 36, marginBottom: 20,
  },
  title: { fontSize: 38, fontWeight: 'bold', color: C.text, marginBottom: 6 },
  sub: { fontSize: 16, color: C.muted, marginBottom: 40 },
  features: { width: '100%', marginBottom: 44 },
  feature: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  featureText: { fontSize: 15, color: C.text, flex: 1 },
  primary: {
    width: '100%', backgroundColor: C.accent, paddingVertical: 16,
    borderRadius: 14, alignItems: 'center', marginBottom: 12,
  },
  primaryText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  secondary: {
    width: '100%', borderWidth: 1.5, borderColor: C.accent,
    paddingVertical: 16, borderRadius: 14, alignItems: 'center',
  },
  secondaryText: { color: C.accent, fontSize: 18, fontWeight: '600' },
});
