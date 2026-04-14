import {
  getDaysInMonth as fnsGetDaysInMonth,
  getDay,
  format,
  isToday as fnsIsToday,
  isWeekend as fnsIsWeekend,
  differenceInCalendarDays,
  startOfMonth,
  parseISO,
  isBefore,
  isAfter,
  endOfMonth,
} from "date-fns"
import { zhTW } from "date-fns/locale"

const WEEKDAY_SHORT = ["日", "一", "二", "三", "四", "五", "六"]

export function getDaysInMonth(year: number, month: number): number {
  return fnsGetDaysInMonth(new Date(year, month))
}

export function getWeekdayShort(year: number, month: number, day: number): string {
  const date = new Date(year, month, day)
  return WEEKDAY_SHORT[getDay(date)]
}

export function isToday(year: number, month: number, day: number): boolean {
  return fnsIsToday(new Date(year, month, day))
}

export function isWeekend(year: number, month: number, day: number): boolean {
  return fnsIsWeekend(new Date(year, month, day))
}

export function getMonthName(month: number): string {
  return format(new Date(2024, month, 1), "MMM").toUpperCase()
}

export function getMonthNameFull(month: number): string {
  return format(new Date(2024, month, 1), "MMMM")
}

export function getMonthNameZh(month: number): string {
  return format(new Date(2024, month, 1), "M月", { locale: zhTW })
}

export function calculateBarPosition(
  eventStart: string,
  eventEnd: string,
  viewYear: number,
  viewMonth: number,
  dayWidth: number
): { left: number; width: number; visible: boolean } {
  const start = parseISO(eventStart)
  const end = parseISO(eventEnd)
  const monthStart = startOfMonth(new Date(viewYear, viewMonth))
  const monthEnd = endOfMonth(new Date(viewYear, viewMonth))

  // Check if event overlaps with the viewed month
  if (isAfter(start, monthEnd) || isBefore(end, monthStart)) {
    return { left: 0, width: 0, visible: false }
  }

  // Calculate visible start
  const visibleStart = isBefore(start, monthStart) ? monthStart : start
  const visibleEnd = isAfter(end, monthEnd) ? monthEnd : end

  const startOffset = differenceInCalendarDays(visibleStart, monthStart)
  const duration = differenceInCalendarDays(visibleEnd, visibleStart) + 1

  return {
    left: startOffset * dayWidth,
    width: duration * dayWidth - 4, // 4px gap for bar separation
    visible: true,
  }
}

export function formatDateRange(start: string, end: string): string {
  const s = parseISO(start)
  const e = parseISO(end)
  return `${format(s, "yyyy/MM/dd", { locale: zhTW })} — ${format(e, "yyyy/MM/dd", { locale: zhTW })}`
}

export function formatDate(date: string): string {
  return format(parseISO(date), "yyyy/MM/dd (EEE)", { locale: zhTW })
}
