import { useRouter } from 'expo-router';
import { ChevronLeft, ChevronRight, Compass, Plus } from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedBackground } from '../../components/common/ThemedBackground';
import { MonthGrid } from '../../components/calendar/MonthGrid';
import {
  buildMonthGrid,
  getDayFullInfo,
} from '../../core/calendar/dayInfo';
import {
  DAY_OF_WEEK_NAMES,
  LUNAR_MONTH_NAMES,
} from '../../core/fengshui/fengshui';
import { useEventStore } from '../../store/useEventStore';
import { useAppTheme } from '../../store/useSettingsStore';

export default function MonthScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useMemo(() => new Date(), []);
  const todaySolar = useMemo(
    () => ({
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }),
    [now]
  );

  const [viewYear, setViewYear] = useState(todaySolar.year);
  const [viewMonth, setViewMonth] = useState(todaySolar.month);
  const [selectedSolar, setSelectedSolar] = useState(todaySolar);

  const events = useEventStore((s) => s.events);
  const getEventsForDate = useEventStore((s) => s.getEventsForDate);

  const cells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, todaySolar),
    [viewYear, viewMonth, todaySolar]
  );

  const eventDateKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const c of cells) {
      const matched = getEventsForDate(
        c.solarDay,
        c.solarMonth,
        c.solarYear,
        c.lunarDay,
        c.lunarMonth,
        c.lunarYear,
        c.isLeapMonth
      );
      if (matched.length > 0) {
        keys.add(`${c.solarYear}-${c.solarMonth}-${c.solarDay}`);
      }
    }
    return keys;
  }, [cells, events, getEventsForDate]);

  const selectedInfo = useMemo(
    () =>
      getDayFullInfo(
        selectedSolar.day,
        selectedSolar.month,
        selectedSolar.year
      ),
    [selectedSolar]
  );

  const selectedEvents = useMemo(
    () =>
      getEventsForDate(
        selectedInfo.solar.day,
        selectedInfo.solar.month,
        selectedInfo.solar.year,
        selectedInfo.lunar.day,
        selectedInfo.lunar.month,
        selectedInfo.lunar.year,
        selectedInfo.lunar.isLeapMonth
      ),
    [events, getEventsForDate, selectedInfo]
  );

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    setViewYear(todaySolar.year);
    setViewMonth(todaySolar.month);
    setSelectedSolar(todaySolar);
  };

  const handleSelectDate = useCallback(
    (day: number, month: number, year: number) => {
      setSelectedSolar({ day, month, year });
      if (month !== viewMonth || year !== viewYear) {
        setViewMonth(month);
        setViewYear(year);
      }
    },
    [viewMonth, viewYear]
  );

  const lunarMonthName =
    LUNAR_MONTH_NAMES[selectedInfo.lunar.month - 1] ??
    `Tháng ${selectedInfo.lunar.month}`;

  const topPad = Platform.OS === 'android' ? insets.top + 12 : 16;

  return (
    <ThemedBackground>
      <ScrollView
        style={styles.safe}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.scroll, { paddingTop: topPad }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Thanh điều hướng tháng */}
        <View style={styles.headerRow}>
          <Pressable
            onPress={goPrevMonth}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <ChevronLeft size={20} color={theme.text} />
          </Pressable>

          <View style={styles.headerTitleBox}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>
              Tháng {viewMonth}, {viewYear}
            </Text>
            <Pressable
              onPress={goToday}
              style={({ pressed }) => [
                styles.todayBtn,
                {
                  backgroundColor: theme.primaryLight,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[styles.todayBtnText, { color: theme.primary }]}>
                Hôm nay
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={goNextMonth}
            style={({ pressed }) => [
              styles.iconBtn,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <ChevronRight size={20} color={theme.text} />
          </Pressable>
        </View>

        {/* Lưới lịch tháng 7x6 */}
        <MonthGrid
          cells={cells}
          selectedSolar={selectedSolar}
          eventDateKeys={eventDateKeys}
          onSelectDate={handleSelectDate}
        />

        {/* Chú thích dấu chấm */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: theme.holidayDot }]}
            />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>
              Mùng 1, Rằm, Ngày lễ
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: theme.eventDot }]}
            />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>
              Sự kiện cá nhân
            </Text>
          </View>
        </View>

        {/* Thẻ tóm tắt ngày đang chọn */}
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.summaryTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.summarySolar, { color: theme.text }]}>
                {DAY_OF_WEEK_NAMES[selectedInfo.solar.dayOfWeek]},{' '}
                {selectedInfo.solar.day}/{selectedInfo.solar.month}/
                {selectedInfo.solar.year}
              </Text>
              <Text style={[styles.summaryLunar, { color: theme.primary }]}>
                Âm lịch: {selectedInfo.lunar.day} tháng {lunarMonthName}
                {selectedInfo.lunar.isLeapMonth ? ' (Nhuận)' : ''} năm{' '}
                {selectedInfo.canChi.year}
              </Text>
              <Text
                style={[styles.summaryMeta, { color: theme.textSecondary }]}
              >
                Ngày {selectedInfo.canChi.day} •{' '}
                {selectedInfo.dayQuality === 'HOANG_DAO'
                  ? 'Hoàng Đạo'
                  : 'Hắc Đạo'}{' '}
                ({selectedInfo.dayStarName})
              </Text>
            </View>
          </View>

          {selectedInfo.holidays.length > 0 ? (
            <View
              style={[
                styles.holidayBanner,
                { backgroundColor: theme.primaryLight },
              ]}
            >
              <Text style={[styles.holidayText, { color: theme.primary }]}>
                {selectedInfo.holidays.join(' • ')}
              </Text>
            </View>
          ) : null}

          {selectedEvents.length > 0 ? (
            <View style={styles.eventsList}>
              {selectedEvents.map((ev) => (
                <View key={ev.id} style={styles.eventRow}>
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: theme.eventDot },
                    ]}
                  />
                  <Text style={[styles.eventName, { color: theme.text }]}>
                    {ev.title}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.summaryActions}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/day-detail',
                  params: {
                    day: String(selectedInfo.solar.day),
                    month: String(selectedInfo.solar.month),
                    year: String(selectedInfo.solar.year),
                  },
                })
              }
              style={({ pressed }) => [
                styles.detailBtn,
                {
                  borderColor: theme.border,
                  backgroundColor: theme.background,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Compass size={15} color={theme.primary} />
              <Text style={[styles.detailBtnText, { color: theme.text }]}>
                Chi tiết phong thủy
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/event-form',
                  params: {
                    lunarDay: String(selectedInfo.lunar.day),
                    lunarMonth: String(selectedInfo.lunar.month),
                    lunarYear: String(selectedInfo.lunar.year),
                    solarDay: String(selectedInfo.solar.day),
                    solarMonth: String(selectedInfo.solar.month),
                    solarYear: String(selectedInfo.solar.year),
                  },
                })
              }
              style={({ pressed }) => [
                styles.addBtn,
                { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Plus size={15} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Thêm sự kiện</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ThemedBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 28, gap: 12 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  headerTitleBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  todayBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  todayBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 12,
  },
  summaryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  summarySolar: {
    fontSize: 16,
    fontWeight: '700',
  },
  summaryLunar: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },
  summaryMeta: {
    fontSize: 13,
    marginTop: 3,
  },
  holidayBanner: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  holidayText: {
    fontSize: 13,
    fontWeight: '700',
  },
  eventsList: {
    gap: 4,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventName: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  summaryActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  detailBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  detailBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 11,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
