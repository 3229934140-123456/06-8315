export interface User {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  role: 'member' | 'coach' | 'admin';
  memberProfile?: MemberProfile;
}

export interface MemberProfile {
  membershipType: string;
  membershipExpireDate: string;
  remainingLessons: number;
  totalLessons: number;
}

export interface Course {
  id: string;
  name: string;
  type: 'yoga' | 'cycling' | 'personal' | 'aerobic';
  description: string;
  duration: number;
  difficulty: 'easy' | 'medium' | 'hard';
  coach: Coach;
}

export interface Coach {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  rating: number;
}

export interface Schedule {
  id: string;
  course: Course;
  coach: Coach;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  location: string;
}

export interface Booking {
  id: string;
  schedule: Schedule;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show';
  bookedAt: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

export interface LessonPackage {
  id: string;
  name: string;
  description: string;
  lessonsCount: number;
  price: number;
  originalPrice: number;
  validDays: number;
}

export interface UserLessonPackage {
  id: string;
  package: LessonPackage;
  remainingLessons: number;
  purchasedAt: string;
  expireDate: string;
  status: 'active' | 'expired' | 'used_up';
}

export interface Review {
  id: string;
  schedule: Schedule;
  coach: Coach;
  rating: number;
  content: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: 'booking_reminder' | 'renewal_reminder' | 'lesson_reminder' | 'system';
  title: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  duration: number;
  price: number;
  originalPrice: number;
  benefits: string[];
}
