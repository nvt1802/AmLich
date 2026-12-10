import { StateStorage } from 'zustand/middleware';

const memoryStorage = new Map<string, string>();

let mmkvInstance: {
  getString: (key: string) => string | undefined;
  set: (key: string, value: string) => void;
  delete?: (key: string) => void;
  remove?: (key: string) => void;
} | null = null;

try {
  // Dùng dynamic require để tương thích cả Native (MMKV) lẫn Web/Jest/Expo Go fallback
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const mmkvModule = require('react-native-mmkv');
  if (typeof mmkvModule?.createMMKV === 'function') {
    mmkvInstance = mmkvModule.createMMKV({ id: 'am-lich-storage' });
  } else if (typeof mmkvModule?.MMKV === 'function') {
    mmkvInstance = new mmkvModule.MMKV({ id: 'am-lich-storage' });
  }
} catch {
  mmkvInstance = null;
}

export const zustandStorage: StateStorage = {
  getItem: (name: string): string | null => {
    if (mmkvInstance) {
      return mmkvInstance.getString(name) ?? null;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(name);
    }
    return memoryStorage.get(name) ?? null;
  },
  setItem: (name: string, value: string): void => {
    if (mmkvInstance) {
      mmkvInstance.set(name, value);
      return;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(name, value);
      return;
    }
    memoryStorage.set(name, value);
  },
  removeItem: (name: string): void => {
    if (mmkvInstance) {
      if (typeof mmkvInstance.remove === 'function') {
        mmkvInstance.remove(name);
      } else if (typeof mmkvInstance.delete === 'function') {
        mmkvInstance.delete(name);
      }
      return;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(name);
      return;
    }
    memoryStorage.delete(name);
  },
};
