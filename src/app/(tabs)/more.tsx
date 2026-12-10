import { useRouter } from 'expo-router';
import {
  Bell,
  BellOff,
  CalendarHeart,
  ChevronRight,
  Clock,
  Moon,
  Palette,
  Plus,
  Sparkles,
  Sun,
} from 'lucide-react-native';
import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedBackground } from '../../components/common/ThemedBackground';
import { ThemeMode } from '../../constants/theme';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  jdFromDate,
  VIETNAM_TIMEZONE,
} from '../../core/lunar/hoNgocDuc';
import {
  getNotificationPermissionStatus,
  requestNotificationPermission,
} from '../../core/notifications/scheduler';
import holidaysData from '../../data/holidays.json';
import { useEventStore } from '../../store/useEventStore';
import { useAppTheme, useSettingsStore } from '../../store/useSettingsStore';
import { HolidayItem, UserEvent } from '../../types/lunar';

const HOLIDAYS: HolidayItem[] = holidaysData as HolidayItem[];
const REMIND_TIME_PRESETS = ['06:30', '07:30', '08:00', '09:00', '20:00'] as const;

const THEME_OPTIONS: { mode: ThemeMode; label: string }[] = [
  { mode: 'light', label: 'Giấy Dó' },
  { mode: 'tet', label: 'Sắc Xuân' },
  { mode: 'dark', label: 'Ban Đêm' },
];

type MoreSection = 'events' | 'settings';

interface ComputedEventView {
  id: string;
  title: string;
  scheduleLabel: string;
  countdownLabel: string;
  daysLeft: number;
  isUrgent: boolean;
  isLunar: boolean;
}

interface ComputedHolidayView {
  key: string;
  name: string;
  dateLabel: string;
  countdownLabel: string;
  daysLeft: number;
  isLunar: boolean;
  solarDay: number;
  solarMonth: number;
  solarYear: number;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatCountdown(daysLeft: number): string {
  if (daysLeft < 0) return 'Đã qua';
  if (daysLeft === 0) return 'Hôm nay';
  if (daysLeft === 1) return 'Ngày mai';
  return `${daysLeft} ngày`;
}

function resolveNextSolarForEvent(
  ev: UserEvent,
  todaySolar: { day: number; month: number; year: number },
  todayLunar: { day: number; month: number; year: number },
  todayJd: number
): number {
  let bestDiff = Number.MAX_SAFE_INTEGER;

  const consider = (d: number, m: number, y: number) => {
    const diff = jdFromDate(d, m, y) - todayJd;
    if (diff >= 0 && diff < bestDiff) {
      bestDiff = diff;
    }
  };

  if (ev.isMonthlyRecurring) {
    if (ev.isLunar) {
      for (let i = 0; i <= 13; i++) {
        let m = todayLunar.month + i;
        let y = todayLunar.year;
        while (m > 12) {
          m -= 12;
          y += 1;
        }
        const s = convertLunar2Solar(ev.day, m, y, false, VIETNAM_TIMEZONE);
        if (s) consider(s.day, s.month, s.year);
      }
    } else {
      for (let i = 0; i <= 12; i++) {
        let m = todaySolar.month + i;
        let y = todaySolar.year;
        while (m > 12) {
          m -= 12;
          y += 1;
        }
        const maxD = new Date(y, m, 0).getDate();
        if (ev.day <= maxD) consider(ev.day, m, y);
      }
    }
  } else if (ev.isYearlyRecurring) {
    for (let y = todaySolar.year - 1; y <= todaySolar.year + 2; y++) {
      if (ev.isLunar) {
        const s = convertLunar2Solar(ev.day, ev.month, y, false, VIETNAM_TIMEZONE);
        if (s) consider(s.day, s.month, s.year);
      } else {
        const maxD = new Date(y, ev.month, 0).getDate();
        if (ev.day <= maxD) consider(ev.day, ev.month, y);
      }
    }
  } else {
    const targetY = ev.year ?? (ev.isLunar ? todayLunar.year : todaySolar.year);
    if (ev.isLunar) {
      const s = convertLunar2Solar(ev.day, ev.month, targetY, false, VIETNAM_TIMEZONE);
      if (s) return jdFromDate(s.day, s.month, s.year) - todayJd;
    } else {
      return jdFromDate(ev.day, ev.month, targetY) - todayJd;
    }
  }

  return bestDiff === Number.MAX_SAFE_INTEGER ? -1 : bestDiff;
}

const EventRow = memo(function EventRow({
  id,
  title,
  scheduleLabel,
  countdownLabel,
  isUrgent,
  isLunar,
  isLast,
  onPressId,
}: {
  id: string;
  title: string;
  scheduleLabel: string;
  countdownLabel: string;
  isUrgent: boolean;
  isLunar: boolean;
  isLast: boolean;
  onPressId: (id: string) => void;
}) {
  const theme = useAppTheme();
  const handlePress = useCallback(() => onPressId(id), [id, onPressId]);

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.listRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
        pressed && { opacity: 0.72 },
      ]}
    >
      <View
        style={[
          styles.rowIcon,
          { backgroundColor: isLunar ? theme.primaryLight : theme.hoangDaoBg },
        ]}
      >
        {isLunar ? (
          <Moon size={16} color={theme.primary} />
        ) : (
          <Sun size={16} color={theme.hoangDao} />
        )}
      </View>

      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.rowSub, { color: theme.textSecondary }]} numberOfLines={1}>
          {scheduleLabel}
        </Text>
      </View>

      <View
        style={[
          styles.badge,
          {
            backgroundColor: isUrgent ? theme.primary : theme.background,
            borderColor: isUrgent ? theme.primary : theme.border,
          },
        ]}
      >
        <Text
          style={[
            styles.badgeText,
            { color: isUrgent ? '#FFFFFF' : theme.textSecondary },
          ]}
        >
          {countdownLabel}
        </Text>
      </View>
      <ChevronRight size={16} color={theme.textMuted} />
    </Pressable>
  );
});

const HolidayRow = memo(function HolidayRow({
  name,
  dateLabel,
  countdownLabel,
  isLunar,
  isLast,
  solarDay,
  solarMonth,
  solarYear,
  onInspectDate,
}: {
  name: string;
  dateLabel: string;
  countdownLabel: string;
  isLunar: boolean;
  isLast: boolean;
  solarDay: number;
  solarMonth: number;
  solarYear: number;
  onInspectDate: (d: number, m: number, y: number) => void;
}) {
  const theme = useAppTheme();
  const handlePress = useCallback(
    () => onInspectDate(solarDay, solarMonth, solarYear),
    [onInspectDate, solarDay, solarMonth, solarYear]
  );

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.listRow,
        !isLast && { borderBottomWidth: 1, borderBottomColor: theme.border },
        pressed && { opacity: 0.72 },
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: isLunar ? theme.primary : theme.accent },
        ]}
      />
      <View style={styles.rowBody}>
        <Text style={[styles.rowTitle, { color: theme.text }]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
          {dateLabel}
        </Text>
      </View>
      <Text style={[styles.holidayCountdown, { color: theme.primary }]}>
        {countdownLabel}
      </Text>
    </Pressable>
  );
});

export default function MoreScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [section, setSection] = useState<MoreSection>('events');

  const events = useEventStore((s) => s.events);
  const themeMode = useSettingsStore((s) => s.themeMode);
  const setThemeMode = useSettingsStore((s) => s.setThemeMode);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore(
    (s) => s.setNotificationsEnabled
  );
  const defaultRemindTime = useSettingsStore((s) => s.defaultRemindTime);
  const setDefaultRemindTime = useSettingsStore((s) => s.setDefaultRemindTime);

  const todayInfo = useMemo(() => {
    const now = new Date();
    const solar = {
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };
    const lunar = convertSolar2Lunar(
      solar.day,
      solar.month,
      solar.year,
      VIETNAM_TIMEZONE
    );
    return { solar, lunar, jd: lunar.jd };
  }, []);

  const computedEvents = useMemo<ComputedEventView[]>(() => {
    const list = events.map((ev) => {
      const daysLeft = resolveNextSolarForEvent(
        ev,
        todayInfo.solar,
        todayInfo.lunar,
        todayInfo.jd
      );
      const calType = ev.isLunar ? 'ÂL' : 'DL';
      const scheduleLabel = ev.isMonthlyRecurring
        ? `Ngày ${ev.day} hàng tháng (${calType})`
        : ev.isYearlyRecurring
          ? `${pad2(ev.day)}/${pad2(ev.month)} hàng năm (${calType})`
          : `${pad2(ev.day)}/${pad2(ev.month)}${ev.year ? `/${ev.year}` : ''} (${calType})`;

      return {
        id: ev.id,
        title: ev.title,
        scheduleLabel,
        countdownLabel: formatCountdown(daysLeft),
        daysLeft,
        isUrgent: daysLeft >= 0 && daysLeft <= 3,
        isLunar: ev.isLunar,
      };
    });

    return list.sort((a, b) => {
      if (a.daysLeft < 0 && b.daysLeft >= 0) return 1;
      if (b.daysLeft < 0 && a.daysLeft >= 0) return -1;
      return a.daysLeft - b.daysLeft;
    });
  }, [events, todayInfo]);

  const upcomingHolidays = useMemo<ComputedHolidayView[]>(() => {
    const candidates: ComputedHolidayView[] = [];
    for (const h of HOLIDAYS) {
      let bestSolar: { day: number; month: number; year: number } | null = null;
      let bestDiff = Number.MAX_SAFE_INTEGER;

      for (let y = todayInfo.solar.year - 1; y <= todayInfo.solar.year + 2; y++) {
        if (h.isLunar) {
          const s = convertLunar2Solar(h.day, h.month, y, false, VIETNAM_TIMEZONE);
          if (s) {
            const diff = jdFromDate(s.day, s.month, s.year) - todayInfo.jd;
            if (diff >= 0 && diff < bestDiff) {
              bestDiff = diff;
              bestSolar = { day: s.day, month: s.month, year: s.year };
            }
          }
        } else {
          const diff = jdFromDate(h.day, h.month, y) - todayInfo.jd;
          if (diff >= 0 && diff < bestDiff) {
            bestDiff = diff;
            bestSolar = { day: h.day, month: h.month, year: y };
          }
        }
      }

      if (bestSolar) {
        candidates.push({
          key: `${h.isLunar ? 'L' : 'S'}-${h.month}-${h.day}-${h.name}`,
          name: h.name,
          dateLabel: `${pad2(bestSolar.day)}/${pad2(bestSolar.month)}/${bestSolar.year} (${pad2(h.day)}/${pad2(h.month)} ${h.isLunar ? 'ÂL' : 'DL'})`,
          countdownLabel: formatCountdown(bestDiff),
          daysLeft: bestDiff,
          isLunar: h.isLunar,
          solarDay: bestSolar.day,
          solarMonth: bestSolar.month,
          solarYear: bestSolar.year,
        });
      }
    }

    candidates.sort((a, b) => a.daysLeft - b.daysLeft);
    return candidates.slice(0, 3);
  }, [todayInfo]);

  const handleOpenCreateEvent = useCallback(() => {
    router.push({
      pathname: '/event-form',
      params: {
        lunarDay: String(todayInfo.lunar.day),
        lunarMonth: String(todayInfo.lunar.month),
        lunarYear: String(todayInfo.lunar.year),
        solarDay: String(todayInfo.solar.day),
        solarMonth: String(todayInfo.solar.month),
        solarYear: String(todayInfo.solar.year),
      },
    });
  }, [router, todayInfo]);

  const handleEditEvent = useCallback(
    (id: string) => {
      router.push({ pathname: '/event-form', params: { id } });
    },
    [router]
  );

  const handleInspectHolidayDate = useCallback(
    (day: number, month: number, year: number) => {
      router.push({
        pathname: '/day-detail',
        params: { day: String(day), month: String(month), year: String(year) },
      });
    },
    [router]
  );

  const handleToggleNotifications = useCallback(
    async (val: boolean) => {
      if (!val) {
        setNotificationsEnabled(false);
        return;
      }
      const status = await getNotificationPermissionStatus();
      if (status === 'granted') {
        setNotificationsEnabled(true);
        return;
      }
      Alert.alert(
        'Bật nhắc nhở ngày Âm lịch',
        'Ứng dụng cần quyền gửi thông báo để nhắc bạn trước các ngày Mùng 1, ngày Rằm, ngày Giỗ (hoạt động hoàn toàn offline).',
        [
          { text: 'Để sau', style: 'cancel' },
          {
            text: 'Cho phép',
            onPress: async () => {
              const granted = await requestNotificationPermission();
              setNotificationsEnabled(granted);
            },
          },
        ]
      );
    },
    [setNotificationsEnabled]
  );

  const topPad = Platform.OS === 'android' ? insets.top + 12 : 16;

  return (
    <ThemedBackground>
      <ScrollView
        style={styles.screen}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.scrollContent, { paddingTop: topPad }]}
        showsVerticalScrollIndicator={false}
      >
      {/* Segmented Control: 2 mục rõ ràng */}
      <View
        style={[
          styles.segmentedWrap,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        {(
          [
            { key: 'events', label: 'Sự kiện & Ngày lễ' },
            { key: 'settings', label: 'Cài đặt' },
          ] as { key: MoreSection; label: string }[]
        ).map((item) => {
          const active = section === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setSection(item.key)}
              style={({ pressed }) => [
                styles.segmentBtn,
                {
                  backgroundColor: active ? theme.primary : 'transparent',
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: active ? '#FFFFFF' : theme.textSecondary },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {section === 'events' ? (
        <View style={styles.sectionGap}>
          {/* Sự kiện của tôi */}
          <View style={styles.sectionHeader}>
            <View style={styles.titleWithIcon}>
              <CalendarHeart size={18} color={theme.primary} />
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                Sự kiện của tôi ({computedEvents.length})
              </Text>
            </View>
            <Pressable
              onPress={handleOpenCreateEvent}
              style={({ pressed }) => [
                styles.addBtn,
                { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Plus size={15} color="#FFFFFF" />
              <Text style={styles.addBtnText}>Thêm</Text>
            </Pressable>
          </View>

          {computedEvents.length > 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              {computedEvents.map((ev, idx) => (
                <EventRow
                  key={ev.id}
                  id={ev.id}
                  title={ev.title}
                  scheduleLabel={ev.scheduleLabel}
                  countdownLabel={ev.countdownLabel}
                  isUrgent={ev.isUrgent}
                  isLunar={ev.isLunar}
                  isLast={idx === computedEvents.length - 1}
                  onPressId={handleEditEvent}
                />
              ))}
            </View>
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                Chưa có sự kiện nào. Nhấn &quot;+ Thêm&quot; để lưu ngày Giỗ,
                Mùng 1 hoặc ngày Rằm.
              </Text>
            </View>
          )}

          {/* Ngày lễ sắp tới (gọn 3 ngày gần nhất) */}
          <View style={[styles.titleWithIcon, { marginTop: 4 }]}>
            <Sparkles size={17} color={theme.accent} />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Ngày lễ sắp tới
            </Text>
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            {upcomingHolidays.map((h, idx) => (
              <HolidayRow
                key={h.key}
                name={h.name}
                dateLabel={h.dateLabel}
                countdownLabel={h.countdownLabel}
                isLunar={h.isLunar}
                isLast={idx === upcomingHolidays.length - 1}
                solarDay={h.solarDay}
                solarMonth={h.solarMonth}
                solarYear={h.solarYear}
                onInspectDate={handleInspectHolidayDate}
              />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.sectionGap}>
          {/* Chủ đề giao diện */}
          <View
            style={[
              styles.settingCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.titleWithIcon}>
              <Palette size={17} color={theme.primary} />
              <Text style={[styles.settingTitle, { color: theme.text }]}>
                Giao diện hiển thị
              </Text>
            </View>
            <View style={styles.themeRow}>
              {THEME_OPTIONS.map((opt) => {
                const active = themeMode === opt.mode;
                return (
                  <Pressable
                    key={opt.mode}
                    onPress={() => setThemeMode(opt.mode)}
                    style={({ pressed }) => [
                      styles.themePill,
                      {
                        backgroundColor: active
                          ? theme.primary
                          : theme.background,
                        borderColor: active ? theme.primary : theme.border,
                        opacity: pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.themePillText,
                        { color: active ? '#FFFFFF' : theme.text },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Thông báo */}
          <View
            style={[
              styles.settingCard,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <View style={styles.notifyRow}>
              <View style={styles.notifyLeft}>
                {notificationsEnabled ? (
                  <Bell size={18} color={theme.primary} />
                ) : (
                  <BellOff size={18} color={theme.textMuted} />
                )}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.settingTitle, { color: theme.text }]}>
                    Nhắc nhở sự kiện
                  </Text>
                  <Text
                    style={[styles.settingSub, { color: theme.textSecondary }]}
                  >
                    Tự động nhắc Mùng 1, Rằm, Ngày Giỗ
                  </Text>
                </View>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{
                  false: theme.border,
                  true: theme.primaryLight,
                }}
                thumbColor={notificationsEnabled ? theme.primary : '#F4F3F4'}
              />
            </View>

            {notificationsEnabled ? (
              <View
                style={[styles.timeWrap, { borderTopColor: theme.border }]}
              >
                <View style={styles.timeLabelRow}>
                  <Clock size={14} color={theme.textSecondary} />
                  <Text
                    style={[
                      styles.timeLabel,
                      { color: theme.textSecondary },
                    ]}
                  >
                    Giờ nhắc mặc định
                  </Text>
                </View>
                <View style={styles.timeRow}>
                  {REMIND_TIME_PRESETS.map((t) => {
                    const active = defaultRemindTime === t;
                    return (
                      <Pressable
                        key={t}
                        onPress={() => setDefaultRemindTime(t)}
                        style={({ pressed }) => [
                          styles.timeChip,
                          {
                            backgroundColor: active
                              ? theme.primary
                              : theme.background,
                            borderColor: active ? theme.primary : theme.border,
                            opacity: pressed ? 0.82 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.timeChipText,
                            { color: active ? '#FFFFFF' : theme.text },
                          ]}
                        >
                          {t}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>

          <Text style={[styles.versionText, { color: theme.textMuted }]}>
            Âm Lịch Việt Nam v1.0.0 • Chuẩn UTC+7 Offline
          </Text>
        </View>
      )}
      </ScrollView>
    </ThemedBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    gap: 16,
  },
  segmentedWrap: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionGap: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12.5,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  holidayCountdown: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  emptyText: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 20,
  },
  settingCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingSub: {
    fontSize: 12.5,
    marginTop: 2,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  themePillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  notifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  notifyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  timeWrap: {
    borderTopWidth: 1,
    paddingTop: 12,
    gap: 8,
  },
  timeLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  timeChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 4,
  },
});
