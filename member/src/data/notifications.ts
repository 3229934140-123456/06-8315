import type { Notification } from '@/types';

export const mockNotifications: Notification[] = [
  {
    id: 'notif-1',
    type: 'booking_reminder',
    title: '课程提醒',
    content: '您预约的明天09:00流瑜伽课程将在1小时后开始，请准时到达。',
    read: false,
    createdAt: '2025-01-16T08:00:00Z'
  },
  {
    id: 'notif-2',
    type: 'lesson_reminder',
    title: '课时不足提醒',
    content: '您的私教课剩余课时已不足5节，请及时续课。',
    read: false,
    createdAt: '2025-01-15T10:00:00Z'
  },
  {
    id: 'notif-3',
    type: 'renewal_reminder',
    title: '会员续费提醒',
    content: '您的会员资格将在7天后到期，请及时续费。',
    read: true,
    createdAt: '2025-01-14T09:00:00Z'
  },
  {
    id: 'notif-4',
    type: 'system',
    title: '预约成功',
    content: '您已成功预约1月18日14:00有氧搏击操课程。',
    read: true,
    createdAt: '2025-01-13T15:30:00Z'
  },
  {
    id: 'notif-5',
    type: 'system',
    title: '课程取消成功',
    content: '您已成功取消1月19日16:00私教课程。',
    read: true,
    createdAt: '2025-01-12T11:00:00Z'
  }
];

export const getUnreadCount = (): number => {
  return mockNotifications.filter(n => !n.read).length;
};

export const getAllNotifications = (): Notification[] => {
  return mockNotifications;
};
