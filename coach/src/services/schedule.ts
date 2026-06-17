import { Schedule } from '../types';
import { schedules } from '../data/schedules';

export const scheduleService = {
  getMySchedules: async (date?: string): Promise<Schedule[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    if (date) {
      return schedules.filter(s => s.date === date);
    }
    return schedules;
  },

  getScheduleById: async (id: string): Promise<Schedule | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return schedules.find(s => s.id === id);
  },

  getDateRangeSchedules: async (startDate: string, endDate: string): Promise<Schedule[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return schedules.filter(s => s.date >= startDate && s.date <= endDate);
  },

  getTodayStats: async (): Promise<{ total: number; completed: number; inProgress: number; scheduled: number }> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    const today = new Date().toISOString().split('T')[0];
    const todaySchedules = schedules.filter(s => s.date === today);
    return {
      total: todaySchedules.length,
      completed: todaySchedules.filter(s => s.status === 'completed').length,
      inProgress: todaySchedules.filter(s => s.status === 'in_progress').length,
      scheduled: todaySchedules.filter(s => s.status === 'scheduled').length
    };
  },

  generateQRCode: async (scheduleId: string): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return `fithub:checkin:${scheduleId}:${Date.now()}`;
  },

  markAttendance: async (scheduleId: string, bookingId: string, method: 'qr' | 'manual'): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return true;
  },

  updateAttendeeStatus: async (attendeeId: string, status: 'checked_in' | 'no_show'): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return true;
  }
};
