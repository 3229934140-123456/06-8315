import type { Schedule } from '@/types';
import { mockSchedules, getSchedulesByDate, getSchedulesByType, getScheduleById } from '@/data/courses';

export const fetchSchedules = async (date: string, type?: string): Promise<Schedule[]> => {
  console.log('[CourseService] fetchSchedules:', date, type);
  await new Promise(resolve => setTimeout(resolve, 300));
  if (type && type !== 'all') {
    return getSchedulesByType(type, date);
  }
  return getSchedulesByDate(date);
};

export const fetchScheduleDetail = async (id: string): Promise<Schedule | undefined> => {
  console.log('[CourseService] fetchScheduleDetail:', id);
  await new Promise(resolve => setTimeout(resolve, 200));
  return getScheduleById(id);
};

export const fetchAllSchedules = async (): Promise<Schedule[]> => {
  console.log('[CourseService] fetchAllSchedules');
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockSchedules;
};
