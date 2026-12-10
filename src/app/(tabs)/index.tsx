import { useRouter } from 'expo-router';
import { Clock } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedBackground } from '../../components/common/ThemedBackground';
import { DayBlockCard } from '../../components/daily/DayBlockCard';
import {
  addDaysToSolar,
  getDayFullInfo,
  getQuoteForJd,
} from '../../core/calendar/dayInfo';
import { useEventStore } from '../../store/useEventStore';
import { useAppTheme } from '../../store/useSettingsStore';

function getTodaySolar() {
  const now = new Date();
  return {
    day: now.getDate(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export default function DailyScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(getTodaySolar);
  const events = useEventStore((s) => s.events);
  const getEventsForDate = useEventStore((s) => s.getEventsForDate);

  const today = useMemo(getTodaySolar, []);
  const isToday =
    selected.day === today.day &&
    selected.month === today.month &&
    selected.year === today.year;

  const info = useMemo(
    () => getDayFullInfo(selected.day, selected.month, selected.year),
    [selected.day, selected.month, selected.year]
  );

  const quote = useMemo(() => getQuoteForJd(info.lunar.jd), [info.lunar.jd]);

  const dayEvents = useMemo(
    () =>
      getEventsForDate(
        info.solar.day,
        info.solar.month,
        info.solar.year,
        info.lunar.day,
        info.lunar.month,
        info.lunar.year,
        info.lunar.isLeapMonth
      ),
    [events, getEventsForDate, info]
  );

  const goPrevDay = () => {
    setSelected((prev) => addDaysToSolar(prev.day, prev.month, prev.year, -1));
  };

  const goNextDay = () => {
    setSelected((prev) => addDaysToSolar(prev.day, prev.month, prev.year, 1));
  };

  const goToday = () => {
    setSelected(getTodaySolar());
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-25, 25])
    .onEnd((event) => {
      if (event.translationX < -50) {
        runOnJS(goNextDay)();
      } else if (event.translationX > 50) {
        runOnJS(goPrevDay)();
      }
    });

  const auspiciousHours = useMemo(
    () => info.zodiacHours.filter((h) => h.isAuspicious),
    [info.zodiacHours]
  );

  const topPad = Platform.OS === 'android' ? insets.top + 12 : 16;

  return (
    <ThemedBackground>
      <ScrollView
        style={styles.safe}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.scroll, { paddingTop: topPad }]}
        showsVerticalScrollIndicator={false}
      >
        <GestureDetector gesture={panGesture}>
          <View>
            <DayBlockCard
              info={info}
              quote={quote}
              events={dayEvents}
              isToday={isToday}
              onPrevDay={goPrevDay}
              onNextDay={goNextDay}
              onToday={goToday}
              onOpenDetail={() =>
                router.push({
                  pathname: '/day-detail',
                  params: {
                    day: String(info.solar.day),
                    month: String(info.solar.month),
                    year: String(info.solar.year),
                  },
                })
              }
              onAddEvent={() =>
                router.push({
                  pathname: '/event-form',
                  params: {
                    lunarDay: String(info.lunar.day),
                    lunarMonth: String(info.lunar.month),
                    lunarYear: String(info.lunar.year),
                    solarDay: String(info.solar.day),
                    solarMonth: String(info.solar.month),
                    solarYear: String(info.solar.year),
                  },
                })
              }
            />
          </View>
        </GestureDetector>

        {/* Tóm tắt Giờ Hoàng Đạo trong ngày */}
        <View
          style={[
            styles.hoursCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.hoursHeader}>
            <Clock size={16} color={theme.hoangDao} />
            <Text style={[styles.hoursTitle, { color: theme.text }]}>
              Giờ Hoàng Đạo hôm nay
            </Text>
          </View>
          <View style={styles.hoursChips}>
            {auspiciousHours.map((h) => (
              <View
                key={h.chiName}
                style={[
                  styles.hourChip,
                  { backgroundColor: theme.hoangDaoBg },
                ]}
              >
                <Text
                  style={[styles.hourChipText, { color: theme.hoangDao }]}
                >
                  {h.hourName}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </ThemedBackground>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  hoursCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  hoursHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  hoursTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  hoursChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hourChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  hourChipText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
