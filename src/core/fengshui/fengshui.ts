import {
  DayQuality,
  TravelDirections,
  ZodiacHourInfo,
} from '../../types/lunar';
import { getSolarTermIndex, VIETNAM_TIMEZONE } from '../lunar/hoNgocDuc';

export const THIEN_CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

export const DIA_CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export const DAY_OF_WEEK_NAMES = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export const LUNAR_MONTH_NAMES = [
  'Giêng',
  'Hai',
  'Ba',
  'Tư',
  'Năm',
  'Sáu',
  'Bảy',
  'Tám',
  'Chín',
  'Mười',
  'Một',
  'Chạp',
] as const;

/**
 * 24 Tiết Khí tương ứng với cung kinh độ Mặt Trời 0..23 (mỗi cung 15 độ, bắt đầu từ 0° = Xuân Phân).
 */
export const SOLAR_TERMS = [
  'Xuân Phân',
  'Thanh Minh',
  'Cốc Vũ',
  'Lập Hạ',
  'Tiểu Mãn',
  'Mang Chủng',
  'Hạ Chí',
  'Tiểu Thử',
  'Đại Thử',
  'Lập Thu',
  'Xử Thử',
  'Bạch Lộ',
  'Thu Phân',
  'Hàn Lộ',
  'Sương Giáng',
  'Lập Đông',
  'Tiểu Tuyết',
  'Đại Tuyết',
  'Đông Chí',
  'Tiểu Hàn',
  'Đại Hàn',
  'Lập Xuân',
  'Vũ Thủy',
  'Kinh Trập',
] as const;

const HOUR_TIME_RANGES = [
  '23:00 - 01:00',
  '01:00 - 03:00',
  '03:00 - 05:00',
  '05:00 - 07:00',
  '07:00 - 09:00',
  '09:00 - 11:00',
  '11:00 - 13:00',
  '13:00 - 15:00',
  '15:00 - 17:00',
  '17:00 - 19:00',
  '19:00 - 21:00',
  '21:00 - 23:00',
] as const;

const HOUR_SHORT_RANGES = [
  '23h-1h',
  '1h-3h',
  '3h-5h',
  '5h-7h',
  '7h-9h',
  '9h-11h',
  '11h-13h',
  '13h-15h',
  '15h-17h',
  '17h-19h',
  '19h-21h',
  '21h-23h',
] as const;

/**
 * Bảng Giờ Hoàng Đạo theo Chi của ngày (0 = Tý .. 11 = Hợi).
 */
const AUSPICIOUS_HOURS_BY_CHI: Record<number, number[]> = {
  0: [0, 1, 3, 6, 8, 9], // Tý
  1: [2, 3, 5, 8, 10, 11], // Sửu
  2: [0, 1, 4, 5, 7, 10], // Dần
  3: [0, 2, 3, 6, 7, 9], // Mão
  4: [2, 4, 5, 8, 9, 11], // Thìn
  5: [1, 4, 6, 7, 10, 11], // Tỵ
  6: [0, 1, 3, 6, 8, 9], // Ngọ
  7: [2, 3, 5, 8, 10, 11], // Mùi
  8: [0, 1, 4, 5, 7, 10], // Thân
  9: [0, 2, 3, 6, 7, 9], // Dậu
  10: [2, 4, 5, 8, 9, 11], // Tuất
  11: [1, 4, 6, 7, 10, 11], // Hợi
};

const TWELVE_STARS = [
  { name: 'Thanh Long', isHoangDao: true },
  { name: 'Minh Đường', isHoangDao: true },
  { name: 'Thiên Hình', isHoangDao: false },
  { name: 'Chu Tước', isHoangDao: false },
  { name: 'Kim Quỹ', isHoangDao: true },
  { name: 'Bảo Quang', isHoangDao: true },
  { name: 'Bạch Hổ', isHoangDao: false },
  { name: 'Ngọc Đường', isHoangDao: true },
  { name: 'Thiên Lao', isHoangDao: false },
  { name: 'Huyền Vũ', isHoangDao: false },
  { name: 'Tư Mệnh', isHoangDao: true },
  { name: 'Câu Trần', isHoangDao: false },
] as const;

const TRUC_NAMES = [
  'Kiến',
  'Trừ',
  'Mãn',
  'Bình',
  'Định',
  'Chấp',
  'Phá',
  'Nguy',
  'Thành',
  'Thu',
  'Khai',
  'Bế',
] as const;

/**
 * 30 cặp Ngũ Hành Nạp Âm cho 60 Hoa Giáp (mỗi 2 năm/ngày liên tiếp dùng chung 1 nạp âm).
 */
const NAP_AM_30 = [
  'Hải Trung Kim',
  'Lư Trung Hỏa',
  'Đại Lâm Mộc',
  'Lộ Bàng Thổ',
  'Kiếm Phong Kim',
  'Sơn Đầu Hỏa',
  'Giản Hạ Thủy',
  'Thành Đầu Thổ',
  'Bạch Lạp Kim',
  'Dương Liễu Mộc',
  'Tuyền Trung Thủy',
  'Ốc Thượng Thổ',
  'Tích Lịch Hỏa',
  'Tùng Bách Mộc',
  'Trường Lưu Thủy',
  'Sa Trung Kim',
  'Sơn Hạ Hỏa',
  'Bình Địa Mộc',
  'Bích Thượng Thổ',
  'Kim Bạch Kim',
  'Phú Đăng Hỏa',
  'Thiên Hà Thủy',
  'Đại Trạch Thổ',
  'Thoa Xuyến Kim',
  'Tang Đố Mộc',
  'Đại Khê Thủy',
  'Sa Trung Thổ',
  'Thiên Thượng Hỏa',
  'Thạch Lựu Mộc',
  'Đại Hải Thủy',
] as const;

export function getDayCanIndex(jd: number): number {
  return (jd + 9) % 10;
}

export function getDayChiIndex(jd: number): number {
  return (jd + 1) % 12;
}

export function getDayCanChi(jd: number): string {
  return `${THIEN_CAN[getDayCanIndex(jd)]} ${DIA_CHI[getDayChiIndex(jd)]}`;
}

export function getMonthCanChi(lunarMonth: number, lunarYear: number): string {
  const canIndex = (lunarYear * 12 + lunarMonth + 3) % 10;
  const chiIndex = (lunarMonth + 1) % 12;
  return `${THIEN_CAN[canIndex]} ${DIA_CHI[chiIndex]}`;
}

export function getYearCanChi(lunarYear: number): string {
  const canIndex = (lunarYear + 6) % 10;
  const chiIndex = (lunarYear + 8) % 12;
  return `${THIEN_CAN[canIndex]} ${DIA_CHI[chiIndex]}`;
}

export function getMidnightHourCanChi(jd: number): string {
  const dayCan = getDayCanIndex(jd);
  const hourCan = (dayCan * 2) % 10;
  return `${THIEN_CAN[hourCan]} Tý`;
}

/**
 * Lấy danh sách 12 canh giờ trong ngày (đánh dấu Giờ Hoàng Đạo / Hắc Đạo).
 */
export function getZodiacHours(jd: number): ZodiacHourInfo[] {
  const dayCan = getDayCanIndex(jd);
  const dayChi = getDayChiIndex(jd);
  const startHourCan = (dayCan * 2) % 10;
  const auspiciousSet = new Set(AUSPICIOUS_HOURS_BY_CHI[dayChi] ?? []);

  return DIA_CHI.map((chiName, chiIdx) => {
    const canName = THIEN_CAN[(startHourCan + chiIdx) % 10];
    return {
      hourName: `${chiName} (${HOUR_SHORT_RANGES[chiIdx]})`,
      chiName,
      canChi: `${canName} ${chiName}`,
      timeRange: HOUR_TIME_RANGES[chiIdx],
      isAuspicious: auspiciousSet.has(chiIdx),
    };
  });
}

/**
 * Tính Tiết Khí theo ngày Julius và múi giờ UTC+7.
 */
export function getSolarTerm(jd: number, timeZone: number = VIETNAM_TIMEZONE): string {
  const idx = getSolarTermIndex(jd, timeZone);
  return SOLAR_TERMS[idx] ?? 'Xuân Phân';
}

/**
 * Xác định ngày Hoàng Đạo / Hắc Đạo và tên sao trực theo tháng Âm lịch & Chi ngày.
 */
export function getDayStarQuality(
  jd: number,
  lunarMonth: number
): { dayQuality: DayQuality; dayStarName: string } {
  const dayChi = getDayChiIndex(jd);
  // Tháng 1,7 -> Tý(0); 2,8 -> Dần(2); 3,9 -> Thìn(4); 4,10 -> Ngọ(6); 5,11 -> Thân(8); 6,12 -> Tuất(10)
  const thanhLongChi = ((lunarMonth - 1) % 6) * 2;
  const starIdx = (dayChi - thanhLongChi + 12) % 12;
  const star = TWELVE_STARS[starIdx];
  return {
    dayQuality: star.isHoangDao ? 'HOANG_DAO' : 'HAC_DAO',
    dayStarName: star.name,
  };
}

/**
 * Tính 12 Trực trong ngày (theo Chi tháng Âm lịch và Chi ngày).
 */
export function getDayTruc(jd: number, lunarMonth: number): string {
  const monthChi = (lunarMonth + 1) % 12;
  const dayChi = getDayChiIndex(jd);
  const trucIdx = (dayChi - monthChi + 12) % 12;
  return TRUC_NAMES[trucIdx];
}

/**
 * Tính Ngũ Hành Nạp Âm của ngày dựa trên vị trí trong Lục Thập Hoa Giáp.
 */
export function getDayNapAm(jd: number): string {
  const can = getDayCanIndex(jd);
  const chi = getDayChiIndex(jd);
  // Tìm vị trí 0..59 trong chu kỳ 60 Hoa Giáp (Giáp Tý = 0)
  let sexagenaryIndex = 0;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === can && i % 12 === chi) {
      sexagenaryIndex = i;
      break;
    }
  }
  return NAP_AM_30[Math.floor(sexagenaryIndex / 2)];
}

/**
 * Tính các tuổi xung khắc với ngày hiện tại.
 */
export function getConflictingAges(jd: number): string[] {
  const dayCan = getDayCanIndex(jd);
  const dayChi = getDayChiIndex(jd);

  // Lục xung Địa Chi: (chi + 6) % 12
  const oppositeChi = (dayChi + 6) % 12;
  // Tứ hành xung còn lại (tương hình / tương xung)
  const canPlus4 = (dayCan + 4) % 10;
  const canPlus6 = (dayCan + 6) % 10;

  return [
    `${THIEN_CAN[canPlus4]} ${DIA_CHI[oppositeChi]}`,
    `${THIEN_CAN[canPlus6]} ${DIA_CHI[oppositeChi]}`,
  ];
}

/**
 * Tính hướng xuất hành tốt/xấu theo Thiên Can ngày.
 */
export function getTravelDirections(jd: number): TravelDirections {
  const can = getDayCanIndex(jd);
  switch (can) {
    case 0: // Giáp
    case 5: // Kỷ
      return { hyThan: 'Đông Bắc', taiThan: 'Đông Nam', hacThan: 'Tây Bắc' };
    case 1: // Ất
    case 6: // Canh
      return { hyThan: 'Tây Bắc', taiThan: 'Đông Nam', hacThan: 'Đông Bắc' };
    case 2: // Bính
    case 7: // Tân
      return { hyThan: 'Tây Nam', taiThan: 'Đông', hacThan: 'Chính Bắc' };
    case 3: // Đinh
    case 8: // Nhâm
      return { hyThan: 'Chính Nam', taiThan: 'Tây', hacThan: 'Đông Nam' };
    case 4: // Mậu
    case 9: // Quý
    default:
      return { hyThan: 'Đông Nam', taiThan: 'Chính Bắc', hacThan: 'Tây Nam' };
  }
}
