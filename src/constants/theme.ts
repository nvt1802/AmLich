export type ThemeMode = 'light' | 'dark' | 'tet';

export interface ThemePalette {
  mode: ThemeMode;
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryLight: string;
  accent: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  hoangDao: string;
  hoangDaoBg: string;
  hacDao: string;
  hacDaoBg: string;
  eventDot: string;
  holidayDot: string;
  paperCard: string;
  paperHeader: string;
}

export const THEMES: Record<ThemeMode, ThemePalette> = {
  light: {
    mode: 'light',
    background: '#FAF6EE', // Giấy dó nhẹ nhàng
    surface: '#FFFFFF',
    surfaceElevated: '#FFFDF9',
    primary: '#B91C1C', // Đỏ son truyền thống
    primaryLight: '#FEE2E2',
    accent: '#D97706', // Vàng đồng
    text: '#1C1917',
    textSecondary: '#57534E',
    textMuted: '#A8A29E',
    border: '#E7DFD1',
    hoangDao: '#15803D',
    hoangDaoBg: '#DCFCE7',
    hacDao: '#991B1B',
    hacDaoBg: '#FEE2E2',
    eventDot: '#2563EB',
    holidayDot: '#DC2626',
    paperCard: '#FFFDF8',
    paperHeader: '#B91C1C',
  },
  dark: {
    mode: 'dark',
    background: '#111214',
    surface: '#1C1D21',
    surfaceElevated: '#26282E',
    primary: '#EF4444',
    primaryLight: '#3B1818',
    accent: '#F59E0B',
    text: '#F5F5F4',
    textSecondary: '#A8A29E',
    textMuted: '#78716C',
    border: '#2E3038',
    hoangDao: '#4ADE80',
    hoangDaoBg: '#143321',
    hacDao: '#F87171',
    hacDaoBg: '#3B1818',
    eventDot: '#60A5FA',
    holidayDot: '#F87171',
    paperCard: '#1C1D21',
    paperHeader: '#991B1B',
  },
  tet: {
    mode: 'tet',
    background: '#FFF8EC', // Vàng kem Tết
    surface: '#FFFFFF',
    surfaceElevated: '#FFFBEB',
    primary: '#C81E1E', // Đỏ Tết rực rỡ
    primaryLight: '#FDE8E8',
    accent: '#B45309', // Vàng mai
    text: '#29170B',
    textSecondary: '#78350F',
    textMuted: '#B45309',
    border: '#FDE68A',
    hoangDao: '#15803D',
    hoangDaoBg: '#DCFCE7',
    hacDao: '#B91C1C',
    hacDaoBg: '#FEE2E2',
    eventDot: '#2563EB',
    holidayDot: '#DC2626',
    paperCard: '#FFFDF5',
    paperHeader: '#C81E1E',
  },
};
