import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { UserEvent } from '../types/lunar';
import { zustandStorage } from './storage';

interface EventState {
  events: UserEvent[];
  addEvent: (event: Omit<UserEvent, 'id' | 'createdAt'>) => UserEvent;
  updateEvent: (id: string, patch: Partial<Omit<UserEvent, 'id'>>) => void;
  deleteEvent: (id: string) => void;
  getEventsForDate: (
    solarDay: number,
    solarMonth: number,
    solarYear: number,
    lunarDay: number,
    lunarMonth: number,
    lunarYear: number,
    isLeapMonth: boolean
  ) => UserEvent[];
}

const DEFAULT_EVENTS: UserEvent[] = [
  {
    id: 'default-mung-1',
    title: 'Cúng Mùng 1 hàng tháng',
    note: 'Thắp hương gia tiên, cầu bình an',
    isLunar: true,
    day: 1,
    month: 1,
    isYearlyRecurring: false,
    isMonthlyRecurring: true,
    remindBeforeDays: 0,
    remindTime: '07:30',
    createdAt: 1700000000000,
  },
  {
    id: 'default-ram',
    title: 'Cúng Rằm hàng tháng',
    note: 'Ngày Rằm 15 Âm lịch',
    isLunar: true,
    day: 15,
    month: 1,
    isYearlyRecurring: false,
    isMonthlyRecurring: true,
    remindBeforeDays: 0,
    remindTime: '07:30',
    createdAt: 1700000000001,
  },
];

export const useEventStore = create<EventState>()(
  persist(
    (set, get) => ({
      events: DEFAULT_EVENTS,
      addEvent: (input) => {
        const newEvent: UserEvent = {
          ...input,
          id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: Date.now(),
        };
        set((state) => ({ events: [newEvent, ...state.events] }));
        return newEvent;
      },
      updateEvent: (id, patch) => {
        set((state) => ({
          events: state.events.map((ev) =>
            ev.id === id ? { ...ev, ...patch } : ev
          ),
        }));
      },
      deleteEvent: (id) => {
        set((state) => ({
          events: state.events.filter((ev) => ev.id !== id),
        }));
      },
      getEventsForDate: (
        solarDay,
        solarMonth,
        solarYear,
        lunarDay,
        lunarMonth,
        lunarYear,
        isLeapMonth
      ) => {
        return get().events.filter((ev) => {
          if (ev.isLunar) {
            if (isLeapMonth) return false;
            if (ev.isMonthlyRecurring) {
              return ev.day === lunarDay;
            }
            if (ev.isYearlyRecurring) {
              return ev.day === lunarDay && ev.month === lunarMonth;
            }
            return (
              ev.day === lunarDay &&
              ev.month === lunarMonth &&
              (ev.year === undefined || ev.year === lunarYear)
            );
          } else {
            if (ev.isMonthlyRecurring) {
              return ev.day === solarDay;
            }
            if (ev.isYearlyRecurring) {
              return ev.day === solarDay && ev.month === solarMonth;
            }
            return (
              ev.day === solarDay &&
              ev.month === solarMonth &&
              (ev.year === undefined || ev.year === solarYear)
            );
          }
        });
      },
    }),
    {
      name: 'am-lich-events',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
