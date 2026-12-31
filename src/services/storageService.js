import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEYS = {
  STAFF_ACCOUNTS: '@lablink:staff_accounts',
  PATIENT_ACCOUNTS: '@lablink:patient_accounts',
  SESSION: '@lablink:session',
  SAMPLES: '@lablink:samples',
  RESULTS: '@lablink:results',
  NOTIFICATIONS: '@lablink:notifications',
  SETTINGS: '@lablink:settings',
};

export async function getItem(key, fallback = null) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.warn(`Storage read error for ${key}:`, error);
    return fallback;
  }
}

export async function setItem(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Storage write error for ${key}:`, error);
    return false;
  }
}

export async function removeItem(key) {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`Storage remove error for ${key}:`, error);
    return false;
  }
}

export default { STORAGE_KEYS, getItem, setItem, removeItem };
