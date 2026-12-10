import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarCell } from '../../core/calendar/dayInfo';
import { useAppTheme } from '../../store/useSettingsStore';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

interface DayCellProps {
  solarDay: number;
  solarMonth: number;
  solarYear: number;
  lunarDay: number;
  lunarMonth: number;
  isLeapMonth: boolean;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  hasHoliday: boolean;
  isSelected: boolean;
  hasUserEvent: boolean;
  onSelectDate: (day: number, month: number, year: number) => void;
}

const DayCell = memo<DayCellProps>(
  ({
    solarDay,
    solarMonth,
    solarYear,
    lunarDay,
    lunarMonth,
    isLeapMonth,
    isCurrentMonth,
    isToday,
    isWeekend,
    hasHoliday,
    isSelected,
    hasUserEvent,
    onSelectDate,
  }) => {
    const theme = useAppTheme();
    const isSpecialLunar = lunarDay === 1 || lunarDay === 15;
    const hasRedDot = hasHoliday || isSpecialLunar;

    const lunarText =
      lunarDay === 1
        ? `${lunarDay}/${lunarMonth}${isLeapMonth ? '*' : ''}`
        : `${lunarDay}`;

    const handlePress = useCallback(() => {
      onSelectDate(solarDay, solarMonth, solarYear);
    }, [onSelectDate, solarDay, solarMonth, solarYear]);

    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.cell,
          {
            backgroundColor: isSelected
              ? theme.primary
              : isToday
                ? theme.primaryLight
                : 'transparent',
            borderColor: isToday ? theme.primary : 'transparent',
            borderWidth: isToday && !isSelected ? 1.5 : 0,
            opacity: pressed ? 0.72 : isCurrentMonth ? 1 : 0.38,
          },
        ]}
      >
        <Text
          style={[
            styles.solarText,
            {
              color: isSelected
                ? '#FFFFFF'
                : isWeekend || hasHoliday
                  ? theme.primary
                  : theme.text,
            },
          ]}
        >
          {solarDay}
        </Text>

        <Text
          style={[
            styles.lunarText,
            {
              color: isSelected
                ? 'rgba(255,255,255,0.9)'
                : isSpecialLunar
                  ? theme.primary
                  : theme.textSecondary,
              fontWeight: isSpecialLunar ? '700' : '400',
            },
          ]}
        >
          {lunarText}
        </Text>

        <View style={styles.dotsRow}>
          {hasRedDot ? (
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: isSelected ? '#FFFFFF' : theme.holidayDot,
                },
              ]}
            />
          ) : null}
          {hasUserEvent ? (
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: isSelected ? '#FDE68A' : theme.eventDot,
                },
              ]}
            />
          ) : null}
        </View>
      </Pressable>
    );
  }
);

DayCell.displayName = 'DayCell';

interface MonthGridProps {
  cells: CalendarCell[];
  selectedSolar: { day: number; month: number; year: number };
  eventDateKeys: Set<string>;
  onSelectDate: (day: number, month: number, year: number) => void;
}

export const MonthGrid: React.FC<MonthGridProps> = ({
  cells,
  selectedSolar,
  eventDateKeys,
  onSelectDate,
}) => {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {/* Hàng tiêu đề Thứ */}
      <View style={styles.weekHeader}>
        {WEEKDAYS.map((day, idx) => (
          <View key={day} style={styles.weekHeaderCell}>
            <Text
              style={[
                styles.weekHeaderText,
                { color: idx >= 5 ? theme.primary : theme.textSecondary },
              ]}
            >
              {day}
            </Text>
          </View>
        ))}
      </View>

      {/* Lưới 7x6 */}
      <View style={styles.grid}>
        {cells.map((cell) => {
          const isSelected =
            cell.solarDay === selectedSolar.day &&
            cell.solarMonth === selectedSolar.month &&
            cell.solarYear === selectedSolar.year;
          const key = `${cell.solarYear}-${cell.solarMonth}-${cell.solarDay}`;
          return (
            <DayCell
              key={key}
              solarDay={cell.solarDay}
              solarMonth={cell.solarMonth}
              solarYear={cell.solarYear}
              lunarDay={cell.lunarDay}
              lunarMonth={cell.lunarMonth}
              isLeapMonth={cell.isLeapMonth}
              isCurrentMonth={cell.isCurrentMonth}
              isToday={cell.isToday}
              isWeekend={cell.isWeekend}
              hasHoliday={cell.holidays.length > 0}
              isSelected={isSelected}
              hasUserEvent={eventDateKeys.has(key)}
              onSelectDate={onSelectDate}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 8,
  },
  weekHeader: {
    flexDirection: 'row',
    paddingVertical: 6,
  },
  weekHeaderCell: {
    width: '14.2857%',
    alignItems: 'center',
  },
  weekHeaderText: {
    fontSize: 12,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.2857%',
    aspectRatio: 0.92,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    paddingVertical: 2,
  },
  solarText: {
    fontSize: 15,
    fontWeight: '700',
  },
  lunarText: {
    fontSize: 10,
    marginTop: 1,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    height: 5,
    marginTop: 2,
    alignItems: 'center',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
