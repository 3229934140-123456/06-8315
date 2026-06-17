import { Schedule, User, Course, Attendee } from '../types';

const coach: User = {
  id: 'coach-001',
  name: '李教练',
  phone: '13800138002',
  avatar: 'https://picsum.photos/seed/coach1/200/200',
  role: 'coach',
  coachProfile: {
    specialty: ['瑜伽', '动感单车', '私教课'],
    experience: 5,
    introduction: '国家一级健身教练，5年教学经验，擅长塑形和力量训练',
    rating: 4.8,
    totalReviews: 156,
    totalClasses: 892
  }
};

const courses: Course[] = [
  {
    id: 'course-001',
    name: '流瑜伽',
    type: 'yoga',
    description: '适合中高级学员的瑜伽课程，注重呼吸与体式的流畅结合',
    duration: 60,
    difficulty: 'intermediate',
    image: 'https://picsum.photos/seed/yoga1/800/600',
    coachId: 'coach-001',
    coach
  },
  {
    id: 'course-002',
    name: '动感单车',
    type: 'cycling',
    description: '高强度有氧训练，燃烧脂肪，提升心肺功能',
    duration: 45,
    difficulty: 'intermediate',
    image: 'https://picsum.photos/seed/cycling1/800/600',
    coachId: 'coach-001',
    coach
  },
  {
    id: 'course-003',
    name: '1对1私教课',
    type: 'personal',
    description: '根据个人身体状况和目标定制的专属训练计划',
    duration: 60,
    difficulty: 'beginner',
    image: 'https://picsum.photos/seed/personal1/800/600',
    coachId: 'coach-001',
    coach
  },
  {
    id: 'course-004',
    name: '有氧搏击操',
    type: 'aerobic',
    description: '结合拳击动作的有氧训练，释放压力，塑造线条',
    duration: 50,
    difficulty: 'intermediate',
    image: 'https://picsum.photos/seed/aerobic1/800/600',
    coachId: 'coach-001',
    coach
  }
];

const members: User[] = [
  {
    id: 'member-001',
    name: '张小明',
    phone: '13900139001',
    avatar: 'https://picsum.photos/seed/member1/200/200',
    role: 'member'
  },
  {
    id: 'member-002',
    name: '李小红',
    phone: '13900139002',
    avatar: 'https://picsum.photos/seed/member2/200/200',
    role: 'member'
  },
  {
    id: 'member-003',
    name: '王大伟',
    phone: '13900139003',
    avatar: 'https://picsum.photos/seed/member3/200/200',
    role: 'member'
  },
  {
    id: 'member-004',
    name: '刘美丽',
    phone: '13900139004',
    avatar: 'https://picsum.photos/seed/member4/200/200',
    role: 'member'
  },
  {
    id: 'member-005',
    name: '陈小强',
    phone: '13900139005',
    avatar: 'https://picsum.photos/seed/member5/200/200',
    role: 'member'
  }
];

const generateAttendees = (count: number, checkedInCount: number = 0): Attendee[] => {
  const attendees: Attendee[] = [];
  for (let i = 0; i < count; i++) {
    attendees.push({
      id: `attendee-${Date.now()}-${i}`,
      bookingId: `booking-${Date.now()}-${i}`,
      memberId: members[i % members.length].id,
      member: members[i % members.length],
      status: i < checkedInCount ? 'checked_in' : 'booked',
      checkedInAt: i < checkedInCount ? new Date().toISOString() : undefined
    });
  }
  return attendees;
};

export const schedules: Schedule[] = [
  {
    id: 'schedule-001',
    courseId: 'course-001',
    course: courses[0],
    coachId: 'coach-001',
    coach,
    date: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    location: '瑜伽室A',
    capacity: 15,
    bookedCount: 12,
    status: 'completed',
    attendees: generateAttendees(12, 10)
  },
  {
    id: 'schedule-002',
    courseId: 'course-002',
    course: courses[1],
    coachId: 'coach-001',
    coach,
    date: new Date().toISOString().split('T')[0],
    startTime: '10:30',
    endTime: '11:15',
    location: '动感单车室',
    capacity: 20,
    bookedCount: 18,
    status: 'in_progress',
    attendees: generateAttendees(18, 15)
  },
  {
    id: 'schedule-003',
    courseId: 'course-003',
    course: courses[2],
    coachId: 'coach-001',
    coach,
    date: new Date().toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '15:00',
    location: '私教区1号',
    capacity: 1,
    bookedCount: 1,
    status: 'scheduled',
    attendees: generateAttendees(1, 0)
  },
  {
    id: 'schedule-004',
    courseId: 'course-004',
    course: courses[3],
    coachId: 'coach-001',
    coach,
    date: new Date().toISOString().split('T')[0],
    startTime: '18:30',
    endTime: '19:20',
    location: '有氧操房',
    capacity: 25,
    bookedCount: 22,
    status: 'scheduled',
    attendees: generateAttendees(22, 0)
  },
  {
    id: 'schedule-005',
    courseId: 'course-002',
    course: courses[1],
    coachId: 'coach-001',
    coach,
    date: new Date().toISOString().split('T')[0],
    startTime: '19:30',
    endTime: '20:15',
    location: '动感单车室',
    capacity: 20,
    bookedCount: 20,
    status: 'scheduled',
    attendees: generateAttendees(20, 0)
  },
  {
    id: 'schedule-006',
    courseId: 'course-001',
    course: courses[0],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    location: '瑜伽室A',
    capacity: 15,
    bookedCount: 10,
    status: 'scheduled',
    attendees: generateAttendees(10, 0)
  },
  {
    id: 'schedule-007',
    courseId: 'course-003',
    course: courses[2],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '11:00',
    location: '私教区1号',
    capacity: 1,
    bookedCount: 1,
    status: 'scheduled',
    attendees: generateAttendees(1, 0)
  },
  {
    id: 'schedule-008',
    courseId: 'course-002',
    course: courses[1],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '18:00',
    endTime: '18:45',
    location: '动感单车室',
    capacity: 20,
    bookedCount: 15,
    status: 'scheduled',
    attendees: generateAttendees(15, 0)
  },
  {
    id: 'schedule-009',
    courseId: 'course-004',
    course: courses[3],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '19:00',
    endTime: '19:50',
    location: '有氧操房',
    capacity: 25,
    bookedCount: 18,
    status: 'scheduled',
    attendees: generateAttendees(18, 0)
  },
  {
    id: 'schedule-010',
    courseId: 'course-001',
    course: courses[0],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
    location: '瑜伽室A',
    capacity: 15,
    bookedCount: 8,
    status: 'scheduled',
    attendees: generateAttendees(8, 0)
  },
  {
    id: 'schedule-011',
    courseId: 'course-003',
    course: courses[2],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    startTime: '14:00',
    endTime: '15:00',
    location: '私教区1号',
    capacity: 1,
    bookedCount: 1,
    status: 'scheduled',
    attendees: generateAttendees(1, 0)
  },
  {
    id: 'schedule-012',
    courseId: 'course-003',
    course: courses[2],
    coachId: 'coach-001',
    coach,
    date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    startTime: '16:00',
    endTime: '17:00',
    location: '私教区1号',
    capacity: 1,
    bookedCount: 1,
    status: 'scheduled',
    attendees: generateAttendees(1, 0)
  }
];

export const coachProfile = coach;

export { courses, members };
