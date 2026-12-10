import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ThemeMode, THEMES, ThemePalette } from '../constants/theme';
import { zustandStorage } from './storage';

interface SettingsState {
  themeMode: ThemeMode;
  notificationsEnabled: boolean;
  defaultRemindTime: string;
  setThemeMode: (mode: ThemeMode) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setDefaultRemindTime: (time: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'light',
      notificationsEnabled: true,
      defaultRemindTime: '08:00',
      setThemeMode: (themeMode) => set({ themeMode }),
      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),
      setDefaultRemindTime: (defaultRemindTime) => set({ defaultRemindTime }),
    }),
    {
      name: 'am-lich-settings',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);

export function useAppTheme(): ThemePalette {
  const mode = useSettingsStore((s) => s.themeMode);
  return THEMES[mode] ?? THEMES.light;
}
