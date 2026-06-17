import { User } from '../types';
import { members } from '../data/schedules';

export const memberService = {
  getMemberById: async (id: string): Promise<User | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return members.find(m => m.id === id);
  },

  searchMembers: async (keyword: string): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const lowerKeyword = keyword.toLowerCase();
    return members.filter(m =>
      m.name.toLowerCase().includes(lowerKeyword) ||
      m.phone.includes(keyword)
    );
  },

  getAttendanceHistory: async (memberId: string): Promise<any[]> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return [];
  }
};
