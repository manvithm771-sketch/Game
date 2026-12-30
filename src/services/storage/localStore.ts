/**
 * Storage abstraction layer.
 * Uses localStorage in browser/react-native-web preview.
 * On native Expo/React Native builds, swap the implementation to AsyncStorage
 * or expo-secure-store without changing any consuming context or screen.
 */

const PREFIX = 'gamex_v1_';

export const localStore = {
  get<T>(key: string, fallback: T): T {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return fallback;
      }
      const raw = window.localStorage.getItem(PREFIX + key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      // Gracefully ignore storage quota issues in prototype mode
    }
  },

  remove(key: string): void {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      window.localStorage.removeItem(PREFIX + key);
    } catch {
      // Ignore
    }
  },
};
