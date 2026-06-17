import type { Schedule, Coach, Course } from '@/types';

const coaches: Coach[] = [
  {
    id: 'coach-1',
    name: '李教练',
    avatar: 'https://picsum.photos/id/64/200/200',
    specialty: '瑜伽、普拉提',
    rating: 4.8
  },
  {
    id: 'coach-2',
    name: '王教练',
    avatar: 'https://picsum.photos/id/91/200/200',
    specialty: '动感单车、HIIT',
    rating: 4.9
  },
  {
    id: 'coach-3',
    name: '张教练',
    avatar: 'https://picsum.photos/id/177/200/200',
    specialty: '私教、力量训练',
    rating: 4.7
  },
  {
    id: 'coach-4',
    name: '刘教练',
    avatar: 'https://picsum.photos/id/338/200/200',
    specialty: '有氧操、舞蹈',
    rating: 4.6
  }
];

const courses: Course[] = [
  {
    id: 'course-1',
    name: '流瑜伽',
    type: 'yoga',
    description: '流瑜伽是一种结合呼吸与体式的动态瑜伽，帮助提升身体柔韧性和核心力量。',
    duration: 60,
    difficulty: 'medium',
    coach: coaches[0]
  },
  {
    id: 'course-2',
    name: '动感单车',
    type: 'cycling',
    description: '高强度间歇训练，燃烧卡路里，提升心肺功能，适合想要快速减脂的会员。',
    duration: 45,
    difficulty: 'hard',
    coach: coaches[1]
  },
  {
    id: 'course-3',
    name: '1对1私教课',
    type: 'personal',
    description: '专业教练一对一指导，根据个人身体状况和目标定制训练计划。',
    duration: 60,
    difficulty: 'medium',
    coach: coaches[2]
  },
  {
    id: 'course-4',
    name: '有氧搏击操',
    type: 'aerobic',
    description: '结合拳击和有氧运动的趣味课程，释放压力，燃烧全身脂肪。',
    duration: 50,
    difficulty: 'medium',
    coach: coaches[3]
  },
  {
    id: 'course-5',
    name: '阴瑜伽',
    type: 'yoga',
    description: '慢节奏的深度拉伸瑜伽，适合压力大、需要放松的人群。',
    duration: 75,
    difficulty: 'easy',
    coach: coaches[0]
  },
  {
    id: 'course-6',
    name: '活力单车',
    type: 'cycling',
    description: '节奏明快的单车课程，配合动感音乐，享受运动的快乐。',
    duration: 45,
    difficulty: 'medium',
    coach: coaches[1]
  }
];

const today = new Date();
const schedules: Schedule[] = [];

for (let day = 0; day < 7; day++) {
  const date = new Date(today);
  date.setDate(today.getDate() + day);
  const dateStr = date.toISOString().split('T')[0];
  
  schedules.push(
    {
      id: `schedule-${day}-1`,
      course: courses[0],
      coach: coaches[0],
      date: dateStr,
      startTime: '09:00',
      endTime: '10:00',
      capacity: 20,
      bookedCount: Math.floor(Math.random() * 15) + 5,
      location: '瑜伽室A'
    },
    {
      id: `schedule-${day}-2`,
      course: courses[1],
      coach: coaches[1],
      date: dateStr,
      startTime: '10:30',
      endTime: '11:15',
      capacity: 25,
      bookedCount: Math.floor(Math.random() * 20) + 5,
      location: '动感单车室'
    },
    {
      id: `schedule-${day}-3`,
      course: courses[3],
      coach: coaches[3],
      date: dateStr,
      startTime: '14:00',
      endTime: '14:50',
      capacity: 30,
      bookedCount: Math.floor(Math.random() * 25) + 5,
      location: '操课室'
    },
    {
      id: `schedule-${day}-4`,
      course: courses[2],
      coach: coaches[2],
      date: dateStr,
      startTime: '16:00',
      endTime: '17:00',
      capacity: 1,
      bookedCount: Math.floor(Math.random() * 2),
      location: '私教区3号'
    },
    {
      id: `schedule-${day}-5`,
      course: courses[4],
      coach: coaches[0],
      date: dateStr,
      startTime: '19:00',
      endTime: '20:15',
      capacity: 15,
      bookedCount: Math.floor(Math.random() * 12) + 3,
      location: '瑜伽室A'
    },
    {
      id: `schedule-${day}-6`,
      course: courses[5],
      coach: coaches[1],
      date: dateStr,
      startTime: '20:00',
      endTime: '20:45',
      capacity: 25,
      bookedCount: Math.floor(Math.random() * 20) + 5,
      location: '动感单车室'
    }
  );
}

export const mockSchedules = schedules;
export const mockCoaches = coaches;
export const mockCourses = courses;

export const getSchedulesByDate = (date: string): Schedule[] => {
  return schedules.filter(s => s.date === date);
};

export const getScheduleById = (id: string): Schedule | undefined => {
  return schedules.find(s => s.id === id);
};

export const getSchedulesByType = (type: string, date: string): Schedule[] => {
  return schedules.filter(s => s.date === date && s.course.type === type);
};
