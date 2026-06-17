import type { LessonPackage, UserLessonPackage, MembershipPlan } from '@/types';

export const mockLessonPackages: LessonPackage[] = [
  {
    id: 'package-1',
    name: '体验套餐',
    description: '适合初次体验私教课程的会员',
    lessonsCount: 5,
    price: 999,
    originalPrice: 1499,
    validDays: 30
  },
  {
    id: 'package-2',
    name: '进阶套餐',
    description: '适合有一定训练基础的会员',
    lessonsCount: 20,
    price: 3599,
    originalPrice: 5999,
    validDays: 90
  },
  {
    id: 'package-3',
    name: '精英套餐',
    description: '适合长期坚持训练的会员',
    lessonsCount: 50,
    price: 7999,
    originalPrice: 14999,
    validDays: 180
  }
];

export const mockUserLessonPackages: UserLessonPackage[] = [
  {
    id: 'user-package-1',
    package: mockLessonPackages[1],
    remainingLessons: 3,
    purchasedAt: '2025-01-01T00:00:00Z',
    expireDate: '2025-04-01T00:00:00Z',
    status: 'active'
  }
];

export const mockMembershipPlans: MembershipPlan[] = [
  {
    id: 'plan-1',
    name: '月卡',
    duration: 30,
    price: 299,
    originalPrice: 399,
    benefits: ['无限团课', '免费体测1次', '储物柜使用']
  },
  {
    id: 'plan-2',
    name: '季卡',
    duration: 90,
    price: 799,
    originalPrice: 1199,
    benefits: ['无限团课', '免费体测3次', '储物柜使用', '免费暂停1次']
  },
  {
    id: 'plan-3',
    name: '年卡',
    duration: 365,
    price: 2599,
    originalPrice: 3999,
    benefits: ['无限团课', '免费体测12次', '储物柜使用', '免费暂停3次', '赠送私教课2节', '亲友体验卡2张']
  }
];

export const getTotalRemainingLessons = (): number => {
  return mockUserLessonPackages
    .filter(p => p.status === 'active')
    .reduce((sum, p) => sum + p.remainingLessons, 0);
};

export const getActiveLessonPackages = (): UserLessonPackage[] => {
  return mockUserLessonPackages.filter(p => p.status === 'active');
};
