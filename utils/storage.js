import AsyncStorage from '@react-native-async-storage/async-storage';

const SPLIT_KEY = '@gymsplit_split';
const FAVS_KEY  = '@gymsplit_favs';

export const getSplit = async () => {
  try {
    const raw = await AsyncStorage.getItem(SPLIT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
};

export const addToSplit = async (entry) => {
  const split = await getSplit();
  const updated = [...split, { ...entry, id: Date.now().toString() }];
  await AsyncStorage.setItem(SPLIT_KEY, JSON.stringify(updated));
  return updated;
};

export const removeFromSplit = async (id) => {
  const split = await getSplit();
  const updated = split.filter(e => e.id !== id);
  await AsyncStorage.setItem(SPLIT_KEY, JSON.stringify(updated));
  return updated;
};

export const clearSplit = async () => {
  await AsyncStorage.removeItem(SPLIT_KEY);
  return [];
};

export const getFavourites = async () => {
  try {
    const raw = await AsyncStorage.getItem(FAVS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) { return []; }
};

export const toggleFavourite = async (exerciseId) => {
  const favs = await getFavourites();
  const updated = favs.includes(exerciseId)
    ? favs.filter(id => id !== exerciseId)
    : [...favs, exerciseId];
  await AsyncStorage.setItem(FAVS_KEY, JSON.stringify(updated));
  return updated;
};
