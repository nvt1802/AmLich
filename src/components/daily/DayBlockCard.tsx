import {
  CalendarHeart,
  ChevronLeft,
  ChevronRight,
  Compass,
  Sparkles,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  DAY_OF_WEEK_NAMES,
  LUNAR_MONTH_NAMES,
} from '../../core/fengshui/fengshui';
import { useAppTheme } from '../../store/useSettingsStore';
import { DayFullInfo, QuoteItem, UserEvent } from '../../types/lunar';

interface DayBlockCardProps {
  info: DayFullInfo;
  quote: QuoteItem;
  events: UserEvent[];
  isToday: boolean;
  onPrevDay: () => void;
  onNextDay: () => void;
  onToday: () => void;
  onOpenDetail: () => void;
  onAddEvent: () => void;
}

export const DayBlockCard: React.FC<DayBlockCardProps> = ({
  info,
  quote,
  events,
  isToday,
  onPrevDay,
  onNextDay,
  onToday,
  onOpenDetail,
  onAddEvent,
}) => {
  const theme = useAppTheme();
  const isSundayOrHoliday =
    info.solar.dayOfWeek === 0 || info.holidays.length > 0;
  const solarDayColor = isSundayOrHoliday ? theme.primary : theme.text;

  const isHoangDao = info.dayQuality === 'HOANG_DAO';
  const lunarMonthLabel =
    LUNAR_MONTH_NAMES[info.lunar.month - 1] ?? `Tháng ${info.lunar.month}`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.paperCard,
          borderColor: theme.border,
        },
      ]}
    >
      {/* Header đỏ truyền thống của tờ lịch block */}
      <View
        style={[styles.headerBar, { backgroundColor: theme.paperHeader }]}
      >
        <Pressable
          onPress={onPrevDay}
          style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.7 }]}
          accessibilityLabel="Ngày trước"
        >
          <ChevronLeft size={22} color="#FFFFFF" />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerMonthText}>
            THÁNG {info.solar.month} NĂM {info.solar.year}
          </Text>
          {!isToday ? (
            <Pressable
              onPress={onToday}
              style={({ pressed }) => [
                styles.todayPill,
                pressed && { opacity: 0.8 },
              ]}
            >
              <Text style={styles.todayPillText}>Hôm nay</Text>
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={onNextDay}
          style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.7 }]}
          accessibilityLabel="Ngày sau"
        >
          <ChevronRight size={22} color="#FFFFFF" />
        </Pressable>
      </View>

      {/* Phần Dương lịch lớn ở giữa */}
      <View style={styles.solarSection}>
        <Text style={[styles.dayOfWeek, { color: solarDayColor }]}>
          {DAY_OF_WEEK_NAMES[info.solar.dayOfWeek]}
        </Text>
        <Text style={[styles.solarDayNumber, { color: solarDayColor }]}>
          {info.solar.day}
        </Text>

        {/* Huy hiệu ngày lễ */}
        {info.holidays.length > 0 ? (
          <View
            style={[
              styles.holidayBadge,
              { backgroundColor: theme.primaryLight },
            ]}
          >
            <Text style={[styles.holidayText, { color: theme.primary }]}>
              {info.holidays.join(' • ')}
            </Text>
          </View>
        ) : null}

        {/* Ca dao / Danh ngôn */}
        <View style={styles.quoteBox}>
          <Text style={[styles.quoteText, { color: theme.textSecondary }]}>
            “{quote.text}”
          </Text>
          {quote.author ? (
            <Text style={[styles.quoteAuthor, { color: theme.textMuted }]}>
              — {quote.author}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      {/* Phần Âm lịch & Can Chi */}
      <View style={styles.lunarSection}>
        <View style={styles.lunarColLeft}>
          <Text style={[styles.lunarLabel, { color: theme.textMuted }]}>
            ÂM LỊCH
          </Text>
          <View style={styles.lunarDayRow}>
            <Text style={[styles.lunarDayBig, { color: theme.primary }]}>
              {info.lunar.day}
            </Text>
            <View style={styles.lunarMonthBox}>
              <Text style={[styles.lunarMonthText, { color: theme.text }]}>
                Tháng {lunarMonthLabel}
                {info.lunar.isLeapMonth ? ' (Nhuận)' : ''}
              </Text>
              <Text
                style={[styles.lunarYearText, { color: theme.textSecondary }]}
              >
                Năm {info.canChi.year}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.lunarColRight}>
          <View
            style={[
              styles.qualityBadge,
              {
                backgroundColor: isHoangDao
                  ? theme.hoangDaoBg
                  : theme.hacDaoBg,
              },
            ]}
          >
            <Sparkles
              size={13}
              color={isHoangDao ? theme.hoangDao : theme.hacDao}
            />
            <Text
              style={[
                styles.qualityText,
                { color: isHoangDao ? theme.hoangDao : theme.hacDao },
              ]}
            >
              {isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
            </Text>
          </View>
          <Text style={[styles.canChiLine, { color: theme.textSecondary }]}>
            Ngày {info.canChi.day}
          </Text>
          <Text style={[styles.canChiLine, { color: theme.textSecondary }]}>
            Tháng {info.canChi.month}
          </Text>
          <Text style={[styles.canChiLine, { color: theme.accent }]}>
            Tiết {info.solarTerm}
          </Text>
        </View>
      </View>

      {/* Sự kiện cá nhân trong ngày */}
      {events.length > 0 ? (
        <View
          style={[
            styles.eventsBox,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          {events.map((ev) => (
            <View key={ev.id} style={styles.eventItem}>
              <View
                style={[styles.eventDot, { backgroundColor: theme.eventDot }]}
              />
              <Text
                style={[styles.eventTitle, { color: theme.text }]}
                numberOfLines={1}
              >
                {ev.title}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Nút thao tác nhanh */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={onOpenDetail}
          style={({ pressed }) => [
            styles.actionBtn,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Compass size={16} color={theme.primary} />
          <Text style={[styles.actionBtnText, { color: theme.text }]}>
            Xem Giờ Tốt & Phong Thủy
          </Text>
        </Pressable>

        <Pressable
          onPress={onAddEvent}
          style={({ pressed }) => [
            styles.addBtn,
            { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          accessibilityLabel="Thêm sự kiện"
        >
          <CalendarHeart size={16} color="#FFFFFF" />
          <Text style={styles.addBtnText}>+ Sự kiện</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  navBtn: {
    padding: 6,
    borderRadius: 20,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerMonthText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  todayPill: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  todayPillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  solarSection: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
  },
  dayOfWeek: {
    fontSize: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  solarDayNumber: {
    fontSize: 92,
    fontWeight: '800',
    lineHeight: 104,
    marginVertical: 2,
  },
  holidayBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginBottom: 10,
  },
  holidayText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
  quoteBox: {
    marginTop: 6,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  quoteText: {
    fontSize: 13.5,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 20,
  },
  quoteAuthor: {
    fontSize: 12,
    marginTop: 4,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  lunarSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  lunarColLeft: {
    flex: 1,
  },
  lunarLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  lunarDayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 10,
  },
  lunarDayBig: {
    fontSize: 40,
    fontWeight: '800',
    lineHeight: 44,
  },
  lunarMonthBox: {
    justifyContent: 'center',
  },
  lunarMonthText: {
    fontSize: 15,
    fontWeight: '700',
  },
  lunarYearText: {
    fontSize: 13,
    marginTop: 2,
  },
  lunarColRight: {
    alignItems: 'flex-end',
    gap: 3,
  },
  qualityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 2,
  },
  qualityText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  canChiLine: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  eventsBox: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  eventDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
