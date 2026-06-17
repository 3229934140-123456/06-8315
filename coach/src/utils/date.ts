import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';

dayjs.locale('zh-cn');

export const formatDate = (date: string | Date, format = 'YYYY-MM-DD'): string => {
  return dayjs(date).format(format);
};

export const formatTime = (date: string | Date, format = 'HH:mm'): string => {
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date, format = 'YYYY-MM-DD HH:mm'): string => {
  return dayjs(date).format(format);
};

export const getDateRange = (days: number): string[] => {
  const dates: string[] = [];
  for (let i = 0; i < days; i++) {
    dates.push(dayjs().add(i, 'day').format('YYYY-MM-DD'));
  }
  return dates;
};

export const getWeekDay = (date: string | Date): string => {
  return dayjs(date).format('ddd');
};

export const getFullWeekDay = (date: string | Date): string => {
  return dayjs(date).format('dddd');
};

export const isToday = (date: string | Date): boolean => {
  return dayjs(date).isSame(dayjs(), 'day');
};

export const isTomorrow = (date: string | Date): boolean => {
  return dayjs(date).isSame(dayjs().add(1, 'day'), 'day');
};

export const relativeDate = (date: string | Date): string => {
  if (isToday(date)) return '今天';
  if (isTomorrow(date)) return '明天';
  return getWeekDay(date);
};

export const getMonthDays = (year: number, month: number): number => {
  return dayjs(`${year}-${month}-01`).daysInMonth();
};

export const getFirstDayOfMonth = (year: number, month: number): number => {
  return dayjs(`${year}-${month}-01`).day();
};

export default dayjs;
