import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import WelcomeScreen from './screens/WelcomeScreen';
import ExerciseListScreen from './screens/ExerciseListScreen';
import AddExerciseScreen from './screens/AddExerciseScreen';
import MySplitScreen from './screens/MySplitScreen';
import TrackWorkoutScreen from './screens/TrackWorkoutScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="ExerciseList" component={ExerciseListScreen} />
          <Stack.Screen name="AddExercise" component={AddExerciseScreen} />
          <Stack.Screen name="MySplit" component={MySplitScreen} />
          <Stack.Screen name="TrackWorkout" component={TrackWorkoutScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
