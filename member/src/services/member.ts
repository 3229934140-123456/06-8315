import type { UserLessonPackage, LessonPackage, MembershipPlan, Notification } from '@/types';
import { mockUserLessonPackages, mockLessonPackages, mockMembershipPlans } from '@/data/lessons';
import { mockNotifications, getAllNotifications, getUnreadCount } from '@/data/notifications';

export const fetchUserLessonPackages = async (): Promise<UserLessonPackage[]> => {
  console.log('[MemberService] fetchUserLessonPackages');
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockUserLessonPackages;
};

export const fetchLessonPackages = async (): Promise<LessonPackage[]> => {
  console.log('[MemberService] fetchLessonPackages');
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockLessonPackages;
};

export const fetchMembershipPlans = async (): Promise<MembershipPlan[]> => {
  console.log('[MemberService] fetchMembershipPlans');
  await new Promise(resolve => setTimeout(resolve, 300));
  return mockMembershipPlans;
};

export const purchaseLessonPackage = async (packageId: string): Promise<boolean> => {
  console.log('[MemberService] purchaseLessonPackage:', packageId);
  await new Promise(resolve => setTimeout(resolve, 800));
  return true;
};

export const renewMembership = async (planId: string): Promise<boolean> => {
  console.log('[MemberService] renewMembership:', planId);
  await new Promise(resolve => setTimeout(resolve, 800));
  return true;
};

export const fetchNotifications = async (): Promise<Notification[]> => {
  console.log('[MemberService] fetchNotifications');
  await new Promise(resolve => setTimeout(resolve, 200));
  return getAllNotifications();
};

export const fetchUnreadCount = async (): Promise<number> => {
  console.log('[MemberService] fetchUnreadCount');
  await new Promise(resolve => setTimeout(resolve, 100));
  return getUnreadCount();
};

export const markNotificationRead = async (notificationId: string): Promise<boolean> => {
  console.log('[MemberService] markNotificationRead:', notificationId);
  await new Promise(resolve => setTimeout(resolve, 100));
  return true;
};
