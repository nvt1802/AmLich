export interface LunarDate {
  day: number; // Ngày âm (1 - 30)
  month: number; // Tháng âm (1 - 12)
  year: number; // Năm âm (VD: 2026)
  isLeapMonth: boolean; // Có phải tháng nhuận không
  jd: number; // Số ngày Julius (Julian Day Number) - dùng để tính Can Chi
}

export interface SolarDate {
  day: number;
  month: number;
  year: number;
  dayOfWeek: number; // 0 (Chủ nhật) -> 6 (Thứ 7)
}

export interface ZodiacHourInfo {
  hourName: string; // VD: "Tý (23h-1h)"
  chiName: string; // VD: "Tý"
  canChi: string; // VD: "Giáp Tý"
  timeRange: string; // VD: "23:00 - 01:00"
  isAuspicious: boolean; // true = Giờ Hoàng Đạo, false = Giờ Hắc Đạo
}

export type DayQuality = 'HOANG_DAO' | 'HAC_DAO' | 'BINH_THUONG';

export interface TravelDirections {
  hyThan: string; // Hướng Hỷ Thần (tình duyên, gia đạo, hỷ sự)
  taiThan: string; // Hướng Tài Thần (tài lộc, công danh)
  hacThan: string; // Hướng Hắc Thần (nên tránh)
}

export interface DayFullInfo {
  solar: SolarDate;
  lunar: LunarDate;
  canChi: {
    day: string; // VD: "Giáp Tý"
    month: string; // VD: "Bính Dần"
    year: string; // VD: "Bính Ngọ"
    hourAtMidnight: string; // Can Chi giờ Tý đầu ngày
  };
  solarTerm: string; // Tiết khí (VD: "Lập Xuân", "Đông Chí")
  zodiacHours: ZodiacHourInfo[];
  dayQuality: DayQuality;
  dayStarName: string; // Tên sao Hoàng/Hắc đạo (Thanh Long, Minh Đường, ...)
  conflictingAges: string[]; // Tuổi xung khắc trong ngày
  travelDirections: TravelDirections;
  napAm: string; // Ngũ hành nạp âm của ngày (VD: "Hải Trung Kim")
  truc: string; // 12 Trực (Kiến, Trừ, Mãn, Bình, Định, Chấp, Phá, Nguy, Thành, Thu, Khai, Bế)
  holidays: string[]; // Tên ngày lễ (nếu có)
}

export interface UserEvent {
  id: string;
  title: string;
  note?: string;
  isLunar: boolean; // true = Sự kiện tính theo lịch Âm (ngày giỗ, cúng rằm)
  day: number;
  month: number;
  year?: number; // Optional nếu lặp lại hàng năm
  isYearlyRecurring: boolean;
  isMonthlyRecurring?: boolean; // Lặp lại hàng tháng (VD: Mùng 1, Rằm)
  remindBeforeDays: number; // Nhắc trước bao nhiêu ngày (0 = đúng ngày, 1 = trước 1 ngày)
  remindTime?: string; // "08:00"
  createdAt: number;
}

export interface HolidayItem {
  name: string;
  day: number;
  month: number;
  isLunar: boolean;
  isPublicHoliday?: boolean;
  description?: string;
}

export interface QuoteItem {
  text: string;
  author?: string;
}
