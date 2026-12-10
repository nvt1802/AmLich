import holidaysData from '../../data/holidays.json';
import quotesData from '../../data/quotes.json';
import { DayFullInfo, HolidayItem, QuoteItem } from '../../types/lunar';
import {
  getConflictingAges,
  getDayCanChi,
  getDayNapAm,
  getDayStarQuality,
  getDayTruc,
  getMidnightHourCanChi,
  getMonthCanChi,
  getSolarTerm,
  getTravelDirections,
  getYearCanChi,
  getZodiacHours,
} from '../fengshui/fengshui';
import {
  convertSolar2Lunar,
  getDayOfWeek,
  jdFromDate,
  jdToDate,
  VIETNAM_TIMEZONE,
} from '../lunar/hoNgocDuc';

const HOLIDAYS: HolidayItem[] = holidaysData as HolidayItem[];
const QUOTES: QuoteItem[] = quotesData as QuoteItem[];

/**
 * Lấy danh sách ngày lễ cho một ngày Dương lịch & Âm lịch tương ứng.
 */
export function getHolidaysForDate(
  solarDay: number,
  solarMonth: number,
  lunarDay: number,
  lunarMonth: number,
  isLeapMonth: boolean
): string[] {
  const result: string[] = [];
  for (const h of HOLIDAYS) {
    if (!h.isLunar && h.day === solarDay && h.month === solarMonth) {
      result.push(h.name);
    } else if (
      h.isLunar &&
      !isLeapMonth &&
      h.day === lunarDay &&
      h.month === lunarMonth
    ) {
      result.push(h.name);
    }
  }
  return result;
}

/**
 * Lấy câu danh ngôn / ca dao cố định theo ngày (deterministic theo jd).
 */
export function getQuoteForJd(jd: number): QuoteItem {
  if (QUOTES.length === 0) {
    return { text: 'Tâm bình an thì vạn sự hanh thông.' };
  }
  const index = Math.abs(jd) % QUOTES.length;
  return QUOTES[index];
}

/**
 * Tổng hợp đầy đủ thông tin Âm lịch, Can Chi, Phong Thủy, Ngày Lễ cho 1 ngày Dương lịch.
 */
export function getDayFullInfo(dd: number, mm: number, yy: number): DayFullInfo {
  const lunar = convertSolar2Lunar(dd, mm, yy, VIETNAM_TIMEZONE);
  const dayOfWeek = getDayOfWeek(dd, mm, yy);
  const { dayQuality, dayStarName } = getDayStarQuality(lunar.jd, lunar.month);

  return {
    solar: {
      day: dd,
      month: mm,
      year: yy,
      dayOfWeek,
    },
    lunar,
    canChi: {
      day: getDayCanChi(lunar.jd),
      month: getMonthCanChi(lunar.month, lunar.year),
      year: getYearCanChi(lunar.year),
      hourAtMidnight: getMidnightHourCanChi(lunar.jd),
    },
    solarTerm: getSolarTerm(lunar.jd, VIETNAM_TIMEZONE),
    zodiacHours: getZodiacHours(lunar.jd),
    dayQuality,
    dayStarName,
    conflictingAges: getConflictingAges(lunar.jd),
    travelDirections: getTravelDirections(lunar.jd),
    napAm: getDayNapAm(lunar.jd),
    truc: getDayTruc(lunar.jd, lunar.month),
    holidays: getHolidaysForDate(
      dd,
      mm,
      lunar.day,
      lunar.month,
      lunar.isLeapMonth
    ),
  };
}

export interface CalendarCell {
  solarDay: number;
  solarMonth: number;
  solarYear: number;
  lunarDay: number;
  lunarMonth: number;
  lunarYear: number;
  isLeapMonth: boolean;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  holidays: string[];
  dayQuality: 'HOANG_DAO' | 'HAC_DAO' | 'BINH_THUONG';
  jd: number;
}

/**
 * Tạo lưới 42 ô (7 cột x 6 hàng, bắt đầu từ Thứ Hai) cho màn hình Lịch Tháng.
 */
export function buildMonthGrid(
  year: number,
  month: number,
  todaySolar?: { day: number; month: number; year: number }
): CalendarCell[] {
  const firstDayJd = jdFromDate(1, month, year);
  const firstDayOfWeek = (firstDayJd + 1) % 7; // 0 = CN, 1 = T2, ..., 6 = T7
  // Chuyển về thứ tự bắt đầu từ Thứ Hai (0 = T2 .. 6 = CN)
  const leadingDays = (firstDayOfWeek + 6) % 7;
  const gridStartJd = firstDayJd - leadingDays;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const jd = gridStartJd + i;
    const [sd, sm, sy] = jdToDate(jd);
    const lunar = convertSolar2Lunar(sd, sm, sy, VIETNAM_TIMEZONE);
    const { dayQuality } = getDayStarQuality(jd, lunar.month);
    const dow = (jd + 1) % 7;
    const isToday =
      !!todaySolar &&
      sd === todaySolar.day &&
      sm === todaySolar.month &&
      sy === todaySolar.year;

    cells.push({
      solarDay: sd,
      solarMonth: sm,
      solarYear: sy,
      lunarDay: lunar.day,
      lunarMonth: lunar.month,
      lunarYear: lunar.year,
      isLeapMonth: lunar.isLeapMonth,
      isCurrentMonth: sm === month && sy === year,
      isToday,
      isWeekend: dow === 0 || dow === 6,
      holidays: getHolidaysForDate(
        sd,
        sm,
        lunar.day,
        lunar.month,
        lunar.isLeapMonth
      ),
      dayQuality,
      jd,
    });
  }
  return cells;
}

/**
 * Cộng/trừ số ngày từ 1 ngày Dương lịch bất kỳ.
 */
export function addDaysToSolar(
  dd: number,
  mm: number,
  yy: number,
  deltaDays: number
): { day: number; month: number; year: number } {
  const jd = jdFromDate(dd, mm, yy) + deltaDays;
  const [day, month, year] = jdToDate(jd);
  return { day, month, year };
}
