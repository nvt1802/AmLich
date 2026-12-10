import { useLocalSearchParams } from 'expo-router';
import {
  AlertTriangle,
  Clock,
  Compass,
  Sparkles,
  Sun,
} from 'lucide-react-native';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { getDayFullInfo } from '../core/calendar/dayInfo';
import {
  DAY_OF_WEEK_NAMES,
  LUNAR_MONTH_NAMES,
} from '../core/fengshui/fengshui';
import { useAppTheme } from '../store/useSettingsStore';

export default function DayDetailScreen() {
  const theme = useAppTheme();
  const params = useLocalSearchParams<{
    day?: string;
    month?: string;
    year?: string;
  }>();

  const now = useMemo(() => new Date(), []);
  const day = parseInt(params.day ?? '', 10) || now.getDate();
  const month = parseInt(params.month ?? '', 10) || now.getMonth() + 1;
  const year = parseInt(params.year ?? '', 10) || now.getFullYear();

  const info = useMemo(
    () => getDayFullInfo(day, month, year),
    [day, month, year]
  );

  const isHoangDao = info.dayQuality === 'HOANG_DAO';
  const lunarMonthName =
    LUNAR_MONTH_NAMES[info.lunar.month - 1] ?? `Tháng ${info.lunar.month}`;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
    >
      {/* Tóm tắt ngày */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.solarTitle, { color: theme.text }]}>
              {DAY_OF_WEEK_NAMES[info.solar.dayOfWeek]}, {info.solar.day}/
              {info.solar.month}/{info.solar.year}
            </Text>
            <Text style={[styles.lunarTitle, { color: theme.primary }]}>
              Âm lịch: {info.lunar.day} tháng {lunarMonthName}
              {info.lunar.isLeapMonth ? ' (Nhuận)' : ''} năm {info.canChi.year}
            </Text>
          </View>
          <View
            style={[
              styles.qualityPill,
              {
                backgroundColor: isHoangDao
                  ? theme.hoangDaoBg
                  : theme.hacDaoBg,
              },
            ]}
          >
            <Sparkles
              size={14}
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
        </View>

        <View style={[styles.divider, { backgroundColor: theme.border }]} />

        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
              Can Chi Ngày
            </Text>
            <Text style={[styles.metaValue, { color: theme.text }]}>
              {info.canChi.day}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
              Can Chi Tháng
            </Text>
            <Text style={[styles.metaValue, { color: theme.text }]}>
              {info.canChi.month}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
              Tiết Khí
            </Text>
            <Text style={[styles.metaValue, { color: theme.accent }]}>
              {info.solarTerm}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
              Ngũ Hành Nạp Âm
            </Text>
            <Text style={[styles.metaValue, { color: theme.text }]}>
              {info.napAm}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
              Sao Trực / Thần Sát
            </Text>
            <Text style={[styles.metaValue, { color: theme.text }]}>
              {info.dayStarName}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={[styles.metaLabel, { color: theme.textMuted }]}>
              Trực Ngày
            </Text>
            <Text style={[styles.metaValue, { color: theme.text }]}>
              Trực {info.truc}
            </Text>
          </View>
        </View>
      </View>

      {/* 12 Canh Giờ */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Clock size={17} color={theme.primary} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            12 Canh Giờ (Hoàng Đạo / Hắc Đạo)
          </Text>
        </View>

        <View style={styles.hoursGrid}>
          {info.zodiacHours.map((h) => (
            <View
              key={h.chiName}
              style={[
                styles.hourCard,
                {
                  backgroundColor: h.isAuspicious
                    ? theme.hoangDaoBg
                    : theme.background,
                  borderColor: h.isAuspicious
                    ? theme.hoangDao
                    : theme.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.hourName,
                  { color: h.isAuspicious ? theme.hoangDao : theme.text },
                ]}
              >
                {h.canChi}
              </Text>
              <Text
                style={[styles.hourRange, { color: theme.textSecondary }]}
              >
                {h.timeRange}
              </Text>
              <Text
                style={[
                  styles.hourTag,
                  {
                    color: h.isAuspicious ? theme.hoangDao : theme.textMuted,
                  },
                ]}
              >
                {h.isAuspicious ? 'Hoàng Đạo' : 'Hắc Đạo'}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Hướng Xuất Hành */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Compass size={17} color={theme.primary} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Hướng Xuất Hành
          </Text>
        </View>

        <View style={styles.dirList}>
          <View style={styles.dirRow}>
            <Text style={[styles.dirLabel, { color: theme.textSecondary }]}>
              Hỷ Thần (Cầu gia đạo, hỷ sự)
            </Text>
            <Text style={[styles.dirVal, { color: theme.hoangDao }]}>
              {info.travelDirections.hyThan}
            </Text>
          </View>
          <View style={styles.dirRow}>
            <Text style={[styles.dirLabel, { color: theme.textSecondary }]}>
              Tài Thần (Cầu tài lộc, công danh)
            </Text>
            <Text style={[styles.dirVal, { color: theme.primary }]}>
              {info.travelDirections.taiThan}
            </Text>
          </View>
          <View style={styles.dirRow}>
            <Text style={[styles.dirLabel, { color: theme.textSecondary }]}>
              Hắc Thần (Hướng xấu nên tránh)
            </Text>
            <Text style={[styles.dirVal, { color: theme.textMuted }]}>
              {info.travelDirections.hacThan}
            </Text>
          </View>
        </View>
      </View>

      {/* Tuổi Xung Khắc */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.sectionHeader}>
          <AlertTriangle size={17} color={theme.accent} />
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Tuổi Xung Khắc Trong Ngày
          </Text>
        </View>
        <View style={styles.ageRow}>
          {info.conflictingAges.map((age) => (
            <View
              key={age}
              style={[
                styles.ageBadge,
                { backgroundColor: theme.primaryLight },
              ]}
            >
              <Sun size={13} color={theme.primary} />
              <Text style={[styles.ageText, { color: theme.primary }]}>
                {age}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  solarTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  lunarTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    marginTop: 4,
  },
  qualityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metaItem: {
    width: '47%',
  },
  metaLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  metaValue: {
    fontSize: 14.5,
    fontWeight: '700',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  hoursGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hourCard: {
    width: '31.5%',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  hourName: {
    fontSize: 13,
    fontWeight: '700',
  },
  hourRange: {
    fontSize: 10.5,
    marginTop: 2,
  },
  hourTag: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  dirList: {
    gap: 8,
  },
  dirRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dirLabel: {
    fontSize: 13.5,
  },
  dirVal: {
    fontSize: 14,
    fontWeight: '700',
  },
  ageRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  ageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  ageText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
});
