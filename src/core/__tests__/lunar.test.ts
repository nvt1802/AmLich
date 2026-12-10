import {
  buildMonthGrid,
  getDayFullInfo,
} from '../calendar/dayInfo';
import {
  getDayCanChi,
  getMonthCanChi,
  getSolarTerm,
  getTravelDirections,
  getYearCanChi,
  getZodiacHours,
} from '../fengshui/fengshui';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  getDaysInLunarMonth,
  getLeapMonthOfYear,
  jdFromDate,
  jdToDate,
  VIETNAM_TIMEZONE,
} from '../lunar/hoNgocDuc';
import { buildNotificationQueue } from '../notifications/lunarNotifications';

describe('Thuật toán Âm Lịch Hồ Ngọc Đức (UTC+7)', () => {
  test('jdFromDate và jdToDate đối xứng nhau', () => {
    const dates: [number, number, number][] = [
      [1, 1, 1900],
      [29, 2, 2024],
      [17, 2, 2026],
      [31, 12, 2030],
    ];
    for (const [d, m, y] of dates) {
      const jd = jdFromDate(d, m, y);
      expect(jdToDate(jd)).toEqual([d, m, y]);
    }
  });

  test('Kiểm tra ngày Tết Nguyên Đán chuẩn Việt Nam (UTC+7)', () => {
    // Tết Giáp Thìn 2024: 10/02/2024 Dương lịch = 01/01/2024 Âm lịch
    const tet2024 = convertSolar2Lunar(10, 2, 2024, VIETNAM_TIMEZONE);
    expect(tet2024).toMatchObject({ day: 1, month: 1, year: 2024, isLeapMonth: false });

    // Tết Ất Tỵ 2025: 29/01/2025 Dương lịch = 01/01/2025 Âm lịch
    const tet2025 = convertSolar2Lunar(29, 1, 2025, VIETNAM_TIMEZONE);
    expect(tet2025).toMatchObject({ day: 1, month: 1, year: 2025, isLeapMonth: false });

    // Tết Bính Ngọ 2026: 17/02/2026 Dương lịch = 01/01/2026 Âm lịch
    const tet2026 = convertSolar2Lunar(17, 2, 2026, VIETNAM_TIMEZONE);
    expect(tet2026).toMatchObject({ day: 1, month: 1, year: 2026, isLeapMonth: false });

    // Giao thừa 2026: 16/02/2026 Dương lịch = 29/12/2025 Âm lịch (tháng Chạp năm Ất Tỵ thiếu 29 ngày)
    const giaoThua2026 = convertSolar2Lunar(16, 2, 2026, VIETNAM_TIMEZONE);
    expect(giaoThua2026).toMatchObject({ day: 29, month: 12, year: 2025, isLeapMonth: false });
  });

  test('Kiểm tra năm có tháng nhuận (2023 nhuận tháng 2, 2025 nhuận tháng 6)', () => {
    expect(getLeapMonthOfYear(2023)).toBe(2);
    expect(getLeapMonthOfYear(2024)).toBeNull();
    expect(getLeapMonthOfYear(2025)).toBe(6);

    // 22/03/2023 Dương lịch = 01/02 nhuận năm 2023 Âm lịch
    const leap2023 = convertSolar2Lunar(22, 3, 2023, VIETNAM_TIMEZONE);
    expect(leap2023).toMatchObject({ day: 1, month: 2, year: 2023, isLeapMonth: true });

    // Chuyển ngược lại từ Âm sang Dương
    const backToSolar = convertLunar2Solar(1, 2, 2023, true, VIETNAM_TIMEZONE);
    expect(backToSolar).toMatchObject({ day: 22, month: 3, year: 2023 });

    // Tháng nhuận không tồn tại trong năm không nhuận phải trả về null
    expect(convertLunar2Solar(1, 2, 2024, true, VIETNAM_TIMEZONE)).toBeNull();
  });

  test('Số ngày trong tháng Âm lịch luôn là 29 hoặc 30', () => {
    for (let m = 1; m <= 12; m++) {
      const days = getDaysInLunarMonth(m, 2026, false);
      expect(days === 29 || days === 30).toBe(true);
    }
  });
});

describe('Phong Thủy & Can Chi', () => {
  test('Can Chi Năm, Tháng, Ngày chính xác', () => {
    expect(getYearCanChi(2024)).toBe('Giáp Thìn');
    expect(getYearCanChi(2025)).toBe('Ất Tỵ');
    expect(getYearCanChi(2026)).toBe('Bính Ngọ');
    expect(getMonthCanChi(1, 2024)).toBe('Bính Dần');
    // 01/01/1900 là ngày Giáp Tuất
    expect(getDayCanChi(jdFromDate(1, 1, 1900))).toBe('Giáp Tuất');
  });

  test('12 Canh giờ luôn có đúng 6 Giờ Hoàng Đạo', () => {
    const jd = jdFromDate(17, 2, 2026);
    const hours = getZodiacHours(jd);
    expect(hours).toHaveLength(12);
    expect(hours.filter((h) => h.isAuspicious)).toHaveLength(6);
  });

  test('Tiết Khí và Hướng Xuất Hành trả về dữ liệu hợp lệ', () => {
    const jd = jdFromDate(4, 2, 2026); // Khoảng Lập Xuân
    const term = getSolarTerm(jd);
    expect(term).toBe('Lập Xuân');

    const dirs = getTravelDirections(jd);
    expect(dirs.hyThan.length).toBeGreaterThan(0);
    expect(dirs.taiThan.length).toBeGreaterThan(0);
  });
});

describe('Lưới Lịch Tháng & Hàng đợi Thông báo', () => {
  test('buildMonthGrid luôn trả về 42 ô và đúng ngày hôm nay', () => {
    const grid = buildMonthGrid(2026, 2, { day: 17, month: 2, year: 2026 });
    expect(grid).toHaveLength(42);
    const todayCell = grid.find((c) => c.isToday);
    expect(todayCell).toBeDefined();
    expect(todayCell?.lunarDay).toBe(1);
    expect(todayCell?.lunarMonth).toBe(1);
    expect(todayCell?.holidays).toContain('Mùng 1 Tết Nguyên Đán');
  });

  test('getDayFullInfo trả về đầy đủ thông tin ngày Tết 2026', () => {
    const info = getDayFullInfo(17, 2, 2026);
    expect(info.canChi.year).toBe('Bính Ngọ');
    expect(info.holidays).toContain('Mùng 1 Tết Nguyên Đán');
    expect(info.zodiacHours).toHaveLength(12);
  });

  test('buildNotificationQueue giới hạn tối đa 60 thông báo và không nhắc trùng tháng nhuận', () => {
    const fromDate = new Date(2025, 0, 1, 7, 0, 0);
    const events = [
      {
        id: 'ram',
        title: 'Cúng Rằm',
        isLunar: true,
        day: 15,
        month: 1,
        isYearlyRecurring: false,
        isMonthlyRecurring: true,
        remindBeforeDays: 0,
        remindTime: '08:00',
        createdAt: 1,
      },
      {
        id: 'gio-2025',
        title: 'Giỗ Tổ (tháng 6 năm nhuận 2025)',
        isLunar: true,
        day: 10,
        month: 6,
        isYearlyRecurring: true,
        remindBeforeDays: 1,
        remindTime: '08:00',
        createdAt: 2,
      },
    ];
    const queue = buildNotificationQueue(events, fromDate, 60);
    expect(queue.length).toBeLessThanOrEqual(60);
    // Sự kiện giỗ tháng 6 năm nhuận 2025 chỉ xuất hiện 1 lần trong năm 2025
    const gioEvents = queue.filter((q) => q.eventId === 'gio-2025');
    expect(gioEvents).toHaveLength(1);
  });
});
