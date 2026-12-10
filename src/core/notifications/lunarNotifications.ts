import { UserEvent } from '../../types/lunar';
import {
  convertLunar2Solar,
  convertSolar2Lunar,
  jdFromDate,
  jdToDate,
  VIETNAM_TIMEZONE,
} from '../lunar/hoNgocDuc';

export interface ScheduledOccurrence {
  eventId: string;
  title: string;
  body: string;
  triggerDate: Date; // Ngày giờ kích hoạt thông báo (theo giờ địa phương)
  eventSolarDate: { day: number; month: number; year: number };
  isLunar: boolean;
}

/**
 * Giới hạn tối đa số notification đặt trước (iOS cho phép tối đa 64 local notifications).
 */
export const MAX_SCHEDULED_NOTIFICATIONS = 60;

/**
 * Tìm tất cả các ngày Dương lịch sắp tới trong `horizonDays` ngày tới cho một UserEvent.
 * - Sự kiện Âm lịch lặp lại hàng năm: mặc định chỉ nhắc vào tháng chính (`isLeapMonth = false`)
 *   để tránh nhắc 2 lần trong năm nhuận (theo Checklist Rủi ro #2).
 * - Sự kiện lặp lại hàng tháng (VD: Mùng 1, Rằm): lặp qua từng tháng âm/dương trong 12 tháng tới.
 */
export function getUpcomingOccurrencesForEvent(
  event: UserEvent,
  fromDate: Date = new Date(),
  horizonDays: number = 365,
  fallbackRemindTime: string = '08:00'
): ScheduledOccurrence[] {
  const results: ScheduledOccurrence[] = [];
  const startYear = fromDate.getFullYear();
  const startMonth = fromDate.getMonth() + 1;
  const startDay = fromDate.getDate();
  const startJd = jdFromDate(startDay, startMonth, startYear);
  const endJd = startJd + horizonDays;

  const [remindHour, remindMinute] = (fallbackRemindTime || event.remindTime || '08:00')
    .split(':')
    .map((n) => parseInt(n, 10) || 0);

  const pushIfInWindow = (
    solarDay: number,
    solarMonth: number,
    solarYear: number
  ) => {
    const eventJd = jdFromDate(solarDay, solarMonth, solarYear);
    const triggerJd = eventJd - (event.remindBeforeDays || 0);
    if (triggerJd < startJd || triggerJd > endJd) return;

    const [td, tm, ty] = jdToDate(triggerJd);
    const triggerDate = new Date(ty, tm - 1, td, remindHour, remindMinute, 0, 0);
    if (triggerDate.getTime() <= fromDate.getTime()) return;

    const prefix =
      event.remindBeforeDays > 0
        ? `Còn ${event.remindBeforeDays} ngày nữa: `
        : 'Hôm nay: ';
    const dateLabel = event.isLunar
      ? `${event.day}/${event.month} Âm lịch`
      : `${solarDay}/${solarMonth} Dương lịch`;

    results.push({
      eventId: event.id,
      title: `${prefix}${event.title}`,
      body: event.note
        ? `${dateLabel} — ${event.note}`
        : `Sự kiện ngày ${dateLabel}`,
      triggerDate,
      eventSolarDate: { day: solarDay, month: solarMonth, year: solarYear },
      isLunar: event.isLunar,
    });
  };

  if (event.isMonthlyRecurring) {
    if (event.isLunar) {
      const startLunar = convertSolar2Lunar(
        startDay,
        startMonth,
        startYear,
        VIETNAM_TIMEZONE
      );
      for (let i = 0; i <= 13; i++) {
        let m = startLunar.month + i;
        let y = startLunar.year;
        while (m > 12) {
          m -= 12;
          y += 1;
        }
        const solar = convertLunar2Solar(
          event.day,
          m,
          y,
          false,
          VIETNAM_TIMEZONE
        );
        if (solar) {
          pushIfInWindow(solar.day, solar.month, solar.year);
        }
      }
    } else {
      for (let i = 0; i <= 12; i++) {
        let m = startMonth + i;
        let y = startYear;
        while (m > 12) {
          m -= 12;
          y += 1;
        }
        const maxDay = new Date(y, m, 0).getDate();
        if (event.day <= maxDay) {
          pushIfInWindow(event.day, m, y);
        }
      }
    }
    return results;
  }

  if (event.isYearlyRecurring) {
    for (let y = startYear - 1; y <= startYear + 2; y++) {
      if (event.isLunar) {
        // Mặc định chỉ nhắc vào tháng chính (isLeapMonth = false)
        const solar = convertLunar2Solar(
          event.day,
          event.month,
          y,
          false,
          VIETNAM_TIMEZONE
        );
        if (solar) {
          pushIfInWindow(solar.day, solar.month, solar.year);
        }
      } else {
        const maxDay = new Date(y, event.month, 0).getDate();
        if (event.day <= maxDay) {
          pushIfInWindow(event.day, event.month, y);
        }
      }
    }
    return results;
  }

  // Sự kiện 1 lần duy nhất
  const targetYear = event.year ?? startYear;
  if (event.isLunar) {
    const solar = convertLunar2Solar(
      event.day,
      event.month,
      targetYear,
      false,
      VIETNAM_TIMEZONE
    );
    if (solar) {
      pushIfInWindow(solar.day, solar.month, solar.year);
    }
  } else {
    pushIfInWindow(event.day, event.month, targetYear);
  }

  return results;
}

/**
 * Tổng hợp và sắp xếp các notification gần nhất cho toàn bộ danh sách sự kiện,
 * giới hạn tối đa `maxCount` (mặc định 60 để an toàn dưới ngưỡng 64 của iOS).
 */
export function buildNotificationQueue(
  events: UserEvent[],
  fromDate: Date = new Date(),
  maxCount: number = MAX_SCHEDULED_NOTIFICATIONS,
  defaultRemindTime: string = '08:00'
): ScheduledOccurrence[] {
  const all: ScheduledOccurrence[] = [];
  for (const ev of events) {
    all.push(
      ...getUpcomingOccurrencesForEvent(ev, fromDate, 365, defaultRemindTime)
    );
  }
  all.sort((a, b) => a.triggerDate.getTime() - b.triggerDate.getTime());
  return all.slice(0, maxCount);
}
