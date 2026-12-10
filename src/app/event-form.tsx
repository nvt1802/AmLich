import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bell, Check, Trash2 } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useEventStore } from '../store/useEventStore';
import { useAppTheme, useSettingsStore } from '../store/useSettingsStore';

const REMIND_OPTIONS = [
  { label: 'Đúng ngày', value: 0 },
  { label: 'Trước 1 ngày', value: 1 },
  { label: 'Trước 3 ngày', value: 3 },
];

export default function EventFormScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    lunarDay?: string;
    lunarMonth?: string;
    lunarYear?: string;
    solarDay?: string;
    solarMonth?: string;
    solarYear?: string;
  }>();

  const events = useEventStore((s) => s.events);
  const addEvent = useEventStore((s) => s.addEvent);
  const updateEvent = useEventStore((s) => s.updateEvent);
  const deleteEvent = useEventStore((s) => s.deleteEvent);
  const defaultRemindTime = useSettingsStore((s) => s.defaultRemindTime);

  const existing = useMemo(
    () => (params.id ? events.find((e) => e.id === params.id) : undefined),
    [events, params.id]
  );

  const now = useMemo(() => new Date(), []);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [isLunar, setIsLunar] = useState(existing?.isLunar ?? true);
  const [dayText, setDayText] = useState(
    String(
      existing?.day ??
        (isLunar
          ? parseInt(params.lunarDay ?? '', 10) || now.getDate()
          : parseInt(params.solarDay ?? '', 10) || now.getDate())
    )
  );
  const [monthText, setMonthText] = useState(
    String(
      existing?.month ??
        (isLunar
          ? parseInt(params.lunarMonth ?? '', 10) || now.getMonth() + 1
          : parseInt(params.solarMonth ?? '', 10) || now.getMonth() + 1)
    )
  );
  const [yearText, setYearText] = useState(
    String(
      existing?.year ??
        (isLunar
          ? parseInt(params.lunarYear ?? '', 10) || now.getFullYear()
          : parseInt(params.solarYear ?? '', 10) || now.getFullYear())
    )
  );
  const [isYearlyRecurring, setIsYearlyRecurring] = useState(
    existing?.isYearlyRecurring ?? true
  );
  const [isMonthlyRecurring, setIsMonthlyRecurring] = useState(
    existing?.isMonthlyRecurring ?? false
  );
  const [remindBeforeDays, setRemindBeforeDays] = useState(
    existing?.remindBeforeDays ?? 0
  );

  const handleToggleCalendarType = (lunarSelected: boolean) => {
    setIsLunar(lunarSelected);
    if (!existing) {
      if (lunarSelected && params.lunarDay && params.lunarMonth) {
        setDayText(params.lunarDay);
        setMonthText(params.lunarMonth);
        if (params.lunarYear) setYearText(params.lunarYear);
      } else if (!lunarSelected && params.solarDay && params.solarMonth) {
        setDayText(params.solarDay);
        setMonthText(params.solarMonth);
        if (params.solarYear) setYearText(params.solarYear);
      }
    }
  };

  const handleSave = () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sự kiện.');
      return;
    }
    const day = parseInt(dayText, 10);
    const month = parseInt(monthText, 10);
    const year = parseInt(yearText, 10);

    if (isNaN(day) || day < 1 || day > 31 || isNaN(month) || month < 1 || month > 12) {
      Alert.alert('Ngày không hợp lệ', 'Vui lòng kiểm tra lại ngày và tháng.');
      return;
    }

    const payload = {
      title: cleanTitle,
      note: note.trim() || undefined,
      isLunar,
      day,
      month,
      year: !isYearlyRecurring && !isMonthlyRecurring && !isNaN(year) ? year : undefined,
      isYearlyRecurring,
      isMonthlyRecurring,
      remindBeforeDays,
      remindTime: existing?.remindTime ?? defaultRemindTime,
    };

    if (existing) {
      updateEvent(existing.id, payload);
    } else {
      addEvent(payload);
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Xóa sự kiện', `Bạn có chắc muốn xóa "${existing.title}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => {
          deleteEvent(existing.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.label, { color: theme.text }]}>Tên sự kiện *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="VD: Giỗ ông nội, Cúng Rằm..."
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            {
              color: theme.text,
              backgroundColor: theme.background,
              borderColor: theme.border,
            },
          ]}
        />

        <Text style={[styles.label, { color: theme.text, marginTop: 12 }]}>
          Ghi chú
        </Text>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Lễ vật, lời nhắc thêm..."
          placeholderTextColor={theme.textMuted}
          multiline
          style={[
            styles.input,
            styles.textArea,
            {
              color: theme.text,
              backgroundColor: theme.background,
              borderColor: theme.border,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <Text style={[styles.label, { color: theme.text }]}>Loại lịch</Text>
        <View style={styles.segmentRow}>
          <Pressable
            onPress={() => handleToggleCalendarType(true)}
            style={({ pressed }) => [
              styles.segmentBtn,
              {
                backgroundColor: isLunar ? theme.primary : theme.background,
                borderColor: isLunar ? theme.primary : theme.border,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                { color: isLunar ? '#FFFFFF' : theme.text },
              ]}
            >
              Âm Lịch
            </Text>
          </Pressable>
          <Pressable
            onPress={() => handleToggleCalendarType(false)}
            style={({ pressed }) => [
              styles.segmentBtn,
              {
                backgroundColor: !isLunar ? theme.primary : theme.background,
                borderColor: !isLunar ? theme.primary : theme.border,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                { color: !isLunar ? '#FFFFFF' : theme.text },
              ]}
            >
              Dương Lịch
            </Text>
          </Pressable>
        </View>

        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <Text style={[styles.smallLabel, { color: theme.textSecondary }]}>
              Ngày
            </Text>
            <TextInput
              value={dayText}
              onChangeText={setDayText}
              keyboardType="number-pad"
              maxLength={2}
              style={[
                styles.input,
                styles.centerInput,
                {
                  color: theme.text,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
            />
          </View>

          {!isMonthlyRecurring && (
            <View style={styles.dateField}>
              <Text style={[styles.smallLabel, { color: theme.textSecondary }]}>
                Tháng
              </Text>
              <TextInput
                value={monthText}
                onChangeText={setMonthText}
                keyboardType="number-pad"
                maxLength={2}
                style={[
                  styles.input,
                  styles.centerInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
          )}

          {!isYearlyRecurring && !isMonthlyRecurring && (
            <View style={styles.dateField}>
              <Text style={[styles.smallLabel, { color: theme.textSecondary }]}>
                Năm
              </Text>
              <TextInput
                value={yearText}
                onChangeText={setYearText}
                keyboardType="number-pad"
                maxLength={4}
                style={[
                  styles.input,
                  styles.centerInput,
                  {
                    color: theme.text,
                    backgroundColor: theme.background,
                    borderColor: theme.border,
                  },
                ]}
              />
            </View>
          )}
        </View>

        <View style={[styles.switchRow, { borderTopColor: theme.border }]}>
          <Text style={[styles.switchLabel, { color: theme.text }]}>
            Lặp lại hàng năm
          </Text>
          <Switch
            value={isYearlyRecurring}
            onValueChange={(val) => {
              setIsYearlyRecurring(val);
              if (val) setIsMonthlyRecurring(false);
            }}
            trackColor={{ false: theme.border, true: theme.primaryLight }}
            thumbColor={isYearlyRecurring ? theme.primary : '#F4F3F4'}
          />
        </View>

        <View style={[styles.switchRow, { borderTopColor: theme.border }]}>
          <Text style={[styles.switchLabel, { color: theme.text }]}>
            Lặp lại hàng tháng (VD: Mùng 1, Rằm)
          </Text>
          <Switch
            value={isMonthlyRecurring}
            onValueChange={(val) => {
              setIsMonthlyRecurring(val);
              if (val) setIsYearlyRecurring(false);
            }}
            trackColor={{ false: theme.border, true: theme.primaryLight }}
            thumbColor={isMonthlyRecurring ? theme.primary : '#F4F3F4'}
          />
        </View>
      </View>

      {/* Nhắc nhở */}
      <View
        style={[
          styles.card,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}
      >
        <View style={styles.remindHeader}>
          <Bell size={16} color={theme.primary} />
          <Text style={[styles.label, { color: theme.text }]}>
            Thời điểm nhắc nhở
          </Text>
        </View>
        <View style={styles.segmentRow}>
          {REMIND_OPTIONS.map((opt) => {
            const active = remindBeforeDays === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setRemindBeforeDays(opt.value)}
                style={({ pressed }) => [
                  styles.segmentBtn,
                  {
                    backgroundColor: active ? theme.primary : theme.background,
                    borderColor: active ? theme.primary : theme.border,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: active ? '#FFFFFF' : theme.text, fontSize: 12.5 },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Nút lưu & xóa */}
      <Pressable
        onPress={handleSave}
        style={({ pressed }) => [
          styles.saveBtn,
          { backgroundColor: theme.primary, opacity: pressed ? 0.85 : 1 },
        ]}
      >
        <Check size={18} color="#FFFFFF" />
        <Text style={styles.saveBtnText}>
          {existing ? 'Cập nhật sự kiện' : 'Lưu sự kiện'}
        </Text>
      </Pressable>

      {existing ? (
        <Pressable
          onPress={handleDelete}
          style={({ pressed }) => [
            styles.deleteBtn,
            {
              backgroundColor: theme.hacDaoBg,
              borderColor: theme.hacDao,
              opacity: pressed ? 0.82 : 1,
            },
          ]}
        >
          <Trash2 size={17} color={theme.hacDao} />
          <Text style={[styles.deleteBtnText, { color: theme.hacDao }]}>
            Xóa sự kiện này
          </Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 36, gap: 14 },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  smallLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  centerInput: {
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 17,
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 8,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
  },
  dateRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  dateField: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  remindHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '700',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  deleteBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
