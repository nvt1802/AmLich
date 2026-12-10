import { useRouter } from 'expo-router';
import { ArrowLeftRight, ChevronDown, ChevronUp, Compass } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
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
import { getDayFullInfo } from '../../core/calendar/dayInfo';
import {
  DAY_OF_WEEK_NAMES,
  LUNAR_MONTH_NAMES,
} from '../../core/fengshui/fengshui';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDaysInLunarMonth,
  getLeapMonthOfYear,
  VIETNAM_TIMEZONE,
} from '../../core/lunar/hoNgocDuc';
import { useAppTheme } from '../../store/useSettingsStore';

interface NumberStepperProps {
  label: string;
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  formatValue?: (v: number) => string;
}

const NumberStepper: React.FC<NumberStepperProps> = ({
  label,
  value,
  onIncrement,
  onDecrement,
  formatValue,
}) => {
  const theme = useAppTheme();
  return (
    <View
      style={[
        styles.stepperBox,
        { backgroundColor: theme.background, borderColor: theme.border },
      ]}
    >
      <Text style={[styles.stepperLabel, { color: theme.textMuted }]}>
        {label}
      </Text>
      <Pressable
        onPress={onIncrement}
        style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.6 }]}
      >
        <ChevronUp size={20} color={theme.primary} />
      </Pressable>
      <Text style={[styles.stepperValue, { color: theme.text }]}>
        {formatValue ? formatValue(value) : value}
      </Text>
      <Pressable
        onPress={onDecrement}
        style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.6 }]}
      >
        <ChevronDown size={20} color={theme.primary} />
      </Pressable>
    </View>
  );
};

export default function ConverterScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useMemo(() => new Date(), []);

  const initialSolar = useMemo(
    () => ({
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }),
    [now]
  );

  const initialLunar = useMemo(
    () =>
      convertSolar2Lunar(
        initialSolar.day,
        initialSolar.month,
        initialSolar.year,
        VIETNAM_TIMEZONE
      ),
    [initialSolar]
  );

  const [solar, setSolar] = useState(initialSolar);
  const [lunar, setLunar] = useState({
    day: initialLunar.day,
    month: initialLunar.month,
    year: initialLunar.year,
    isLeapMonth: initialLunar.isLeapMonth,
  });

  const syncFromSolar = (d: number, m: number, y: number) => {
    const clampedYear = Math.max(1900, Math.min(2100, y));
    const clampedMonth = Math.max(1, Math.min(12, m));
    const maxDays = new Date(clampedYear, clampedMonth, 0).getDate();
    const clampedDay = Math.max(1, Math.min(maxDays, d));

    setSolar({ day: clampedDay, month: clampedMonth, year: clampedYear });
    const l = convertSolar2Lunar(
      clampedDay,
      clampedMonth,
      clampedYear,
      VIETNAM_TIMEZONE
    );
    setLunar({
      day: l.day,
      month: l.month,
      year: l.year,
      isLeapMonth: l.isLeapMonth,
    });
  };

  const syncFromLunar = (
    d: number,
    m: number,
    y: number,
    isLeap: boolean
  ) => {
    const clampedYear = Math.max(1900, Math.min(2100, y));
    const clampedMonth = Math.max(1, Math.min(12, m));
    const leapMonth = getLeapMonthOfYear(clampedYear, VIETNAM_TIMEZONE);
    const validLeap = isLeap && leapMonth === clampedMonth;

    const maxDays =
      getDaysInLunarMonth(
        clampedMonth,
        clampedYear,
        validLeap,
        VIETNAM_TIMEZONE
      ) || 29;
    const clampedDay = Math.max(1, Math.min(maxDays, d));

    setLunar({
      day: clampedDay,
      month: clampedMonth,
      year: clampedYear,
      isLeapMonth: validLeap,
    });

    const s = convertLunar2Solar(
      clampedDay,
      clampedMonth,
      clampedYear,
      validLeap,
      VIETNAM_TIMEZONE
    );
    if (s) {
      setSolar({ day: s.day, month: s.month, year: s.year });
    }
  };

  const currentYearLeapMonth = useMemo(
    () => getLeapMonthOfYear(lunar.year, VIETNAM_TIMEZONE),
    [lunar.year]
  );

  const canToggleLeap = currentYearLeapMonth === lunar.month;

  const dayInfo = useMemo(
    () => getDayFullInfo(solar.day, solar.month, solar.year),
    [solar]
  );

  const lunarMonthName =
    LUNAR_MONTH_NAMES[lunar.month - 1] ?? `Tháng ${lunar.month}`;

  const topPad = Platform.OS === 'android' ? insets.top + 12 : 16;

  return (
    <ThemedBackground>
      <ScrollView
        style={styles.safe}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[styles.scroll, { paddingTop: topPad }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.screenTitle, { color: theme.text }]}>
          Đổi Ngày Dương - Âm
        </Text>
        <Text style={[styles.screenSub, { color: theme.textSecondary }]}>
          Đồng bộ 2 chiều chuẩn múi giờ Việt Nam (UTC+7)
        </Text>

        {/* Khối Dương lịch */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              DƯƠNG LỊCH
            </Text>
            <Text style={[styles.cardBadge, { color: theme.primary }]}>
              {DAY_OF_WEEK_NAMES[dayInfo.solar.dayOfWeek]}
            </Text>
          </View>

          <View style={styles.steppersRow}>
            <NumberStepper
              label="Ngày"
              value={solar.day}
              onIncrement={() =>
                syncFromSolar(solar.day + 1, solar.month, solar.year)
              }
              onDecrement={() =>
                syncFromSolar(solar.day - 1, solar.month, solar.year)
              }
            />
            <NumberStepper
              label="Tháng"
              value={solar.month}
              onIncrement={() =>
                syncFromSolar(solar.day, solar.month + 1, solar.year)
              }
              onDecrement={() =>
                syncFromSolar(solar.day, solar.month - 1, solar.year)
              }
            />
            <NumberStepper
              label="Năm"
              value={solar.year}
              onIncrement={() =>
                syncFromSolar(solar.day, solar.month, solar.year + 1)
              }
              onDecrement={() =>
                syncFromSolar(solar.day, solar.month, solar.year - 1)
              }
            />
          </View>
        </View>

        {/* Biểu tượng chuyển đổi */}
        <View style={styles.swapIndicator}>
          <View
            style={[
              styles.swapCircle,
              { backgroundColor: theme.primaryLight, borderColor: theme.border },
            ]}
          >
            <ArrowLeftRight size={18} color={theme.primary} />
          </View>
        </View>

        {/* Khối Âm lịch */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.primary }]}>
              ÂM LỊCH
            </Text>
            <Text style={[styles.cardBadge, { color: theme.textSecondary }]}>
              Tháng {lunarMonthName} • {dayInfo.canChi.year}
            </Text>
          </View>

          <View style={styles.steppersRow}>
            <NumberStepper
              label="Ngày"
              value={lunar.day}
              onIncrement={() =>
                syncFromLunar(
                  lunar.day + 1,
                  lunar.month,
                  lunar.year,
                  lunar.isLeapMonth
                )
              }
              onDecrement={() =>
                syncFromLunar(
                  lunar.day - 1,
                  lunar.month,
                  lunar.year,
                  lunar.isLeapMonth
                )
              }
            />
            <NumberStepper
              label="Tháng"
              value={lunar.month}
              onIncrement={() =>
                syncFromLunar(
                  lunar.day,
                  lunar.month + 1,
                  lunar.year,
                  false
                )
              }
              onDecrement={() =>
                syncFromLunar(
                  lunar.day,
                  lunar.month - 1,
                  lunar.year,
                  false
                )
              }
            />
            <NumberStepper
              label="Năm"
              value={lunar.year}
              onIncrement={() =>
                syncFromLunar(
                  lunar.day,
                  lunar.month,
                  lunar.year + 1,
                  false
                )
              }
              onDecrement={() =>
                syncFromLunar(
                  lunar.day,
                  lunar.month,
                  lunar.year - 1,
                  false
                )
              }
            />
          </View>

          {/* Tùy chọn Tháng nhuận */}
          {currentYearLeapMonth !== null ? (
            <View
              style={[
                styles.leapRow,
                {
                  borderTopColor: theme.border,
                  opacity: canToggleLeap ? 1 : 0.55,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.leapTitle, { color: theme.text }]}>
                  Tháng nhuận (Năm {lunar.year} nhuận tháng{' '}
                  {currentYearLeapMonth})
                </Text>
                {!canToggleLeap ? (
                  <Text
                    style={[styles.leapHint, { color: theme.textMuted }]}
                  >
                    Chọn tháng {currentYearLeapMonth} để bật tháng nhuận
                  </Text>
                ) : null}
              </View>
              <Switch
                value={lunar.isLeapMonth}
                disabled={!canToggleLeap}
                onValueChange={(val) =>
                  syncFromLunar(lunar.day, lunar.month, lunar.year, val)
                }
                trackColor={{
                  false: theme.border,
                  true: theme.primaryLight,
                }}
                thumbColor={lunar.isLeapMonth ? theme.primary : '#F4F3F4'}
              />
            </View>
          ) : null}
        </View>

        {/* Kết quả Can Chi & Nút Chi Tiết */}
        <View
          style={[
            styles.resultCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.resultLine, { color: theme.text }]}>
            Ngày {dayInfo.canChi.day} • Tháng {dayInfo.canChi.month} • Năm{' '}
            {dayInfo.canChi.year}
          </Text>
          <Text style={[styles.resultSub, { color: theme.textSecondary }]}>
            Tiết {dayInfo.solarTerm} •{' '}
            {dayInfo.dayQuality === 'HOANG_DAO' ? 'Ngày Hoàng Đạo' : 'Ngày Hắc Đạo'}{' '}
            ({dayInfo.dayStarName})
          </Text>

          <Pressable
            onPress={() =>
              router.push({
                pathname: '/day-detail',
                params: {
                  day: String(solar.day),
                  month: String(solar.month),
                  year: String(solar.year),
                },
              })
            }
            style={({ pressed }) => [
              styles.detailBtn,
              { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Compass size={16} color="#FFFFFF" />
            <Text style={styles.detailBtnText}>
              Xem chi tiết phong thủy ngày này
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </ThemedBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 32 },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  screenSub: {
    fontSize: 13.5,
    marginTop: 4,
    marginBottom: 14,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cardBadge: {
    fontSize: 13,
    fontWeight: '600',
  },
  steppersRow: {
    flexDirection: 'row',
    gap: 10,
  },
  stepperBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  stepperLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 2,
  },
  stepBtn: {
    padding: 6,
  },
  stepperValue: {
    fontSize: 22,
    fontWeight: '800',
    marginVertical: 2,
  },
  swapIndicator: {
    alignItems: 'center',
    marginVertical: -10,
    zIndex: 2,
  },
  swapCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    gap: 10,
  },
  leapTitle: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  leapHint: {
    fontSize: 11.5,
    marginTop: 2,
  },
  resultCard: {
    marginTop: 14,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  resultLine: {
    fontSize: 15,
    fontWeight: '700',
  },
  resultSub: {
    fontSize: 13.5,
  },
  detailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  detailBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
