export interface User {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  role: 'coach' | 'member' | 'admin';
  coachProfile?: {
    specialty: string[];
    experience: number;
    introduction: string;
    rating: number;
    totalReviews: number;
    totalClasses: number;
  };
  memberProfile?: {
    membershipType: string;
    membershipExpiry: string;
    totalLessons: number;
    remainingLessons: number;
  };
}

export interface Course {
  id: string;
  name: string;
  type: 'yoga' | 'cycling' | 'personal' | 'aerobic';
  description: string;
  duration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  image: string;
  coachId: string;
  coach?: User;
}

export interface Schedule {
  id: string;
  courseId: string;
  course?: Course;
  coachId: string;
  coach?: User;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  capacity: number;
  bookedCount: number;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  attendees?: Attendee[];
}

export interface Attendee {
  id: string;
  bookingId: string;
  memberId: string;
  member: User;
  status: 'booked' | 'checked_in' | 'no_show' | 'cancelled';
  checkedInAt?: string;
}

export interface Review {
  id: string;
  scheduleId: string;
  courseId: string;
  memberId: string;
  member?: User;
  coachId: string;
  rating: number;
  courseRating: number;
  coachRating: number;
  content: string;
  isBadReview: boolean;
  affectsPriority: boolean;
  createdAt: string;
  reply?: string;
}

export interface AttendanceRecord {
  id: string;
  scheduleId: string;
  schedule?: Schedule;
  memberId: string;
  member?: User;
  checkInTime: string;
  method: 'qr' | 'manual';
}
