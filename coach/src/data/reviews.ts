import { Review } from '../types';
import { members } from './schedules';

export const reviews: Review[] = [
  {
    id: 'review-001',
    scheduleId: 'schedule-001',
    courseId: 'course-001',
    memberId: 'member-001',
    member: members[0],
    coachId: 'coach-001',
    rating: 5,
    courseRating: 5,
    coachRating: 5,
    content: '李教练非常专业，动作指导很到位，课程安排也很合理。练完后感觉整个人都舒展了，非常推荐！',
    isBadReview: false,
    affectsPriority: false,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'review-002',
    scheduleId: 'schedule-002',
    courseId: 'course-002',
    memberId: 'member-002',
    member: members[1],
    coachId: 'coach-001',
    rating: 4,
    courseRating: 4,
    coachRating: 4,
    content: '动感单车课程氛围很好，音乐也很带劲。教练的节奏把控不错，就是最后放松环节可以再长一点。',
    isBadReview: false,
    affectsPriority: false,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'review-003',
    scheduleId: 'schedule-003',
    courseId: 'course-003',
    memberId: 'member-003',
    member: members[2],
    coachId: 'coach-001',
    rating: 5,
    courseRating: 5,
    coachRating: 5,
    content: '私教课真的很值！李教练根据我的身体状况制定了专属训练计划，才上了3节课就已经感觉到明显的变化了。',
    isBadReview: false,
    affectsPriority: false,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: 'review-004',
    scheduleId: 'schedule-004',
    courseId: 'course-004',
    memberId: 'member-004',
    member: members[3],
    coachId: 'coach-001',
    rating: 3,
    courseRating: 3,
    coachRating: 3,
    content: '课程内容还行，但是教练今天好像有点不在状态，指导不够细致。希望下次能更好。',
    isBadReview: false,
    affectsPriority: false,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString()
  },
  {
    id: 'review-005',
    scheduleId: 'schedule-005',
    courseId: 'course-001',
    memberId: 'member-005',
    member: members[4],
    coachId: 'coach-001',
    rating: 2,
    courseRating: 2,
    coachRating: 2,
    content: '今天的瑜伽课教练迟到了15分钟，而且课程中途接了好几次电话，体验非常不好。',
    isBadReview: true,
    affectsPriority: true,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString()
  },
  {
    id: 'review-006',
    scheduleId: 'schedule-006',
    courseId: 'course-002',
    memberId: 'member-001',
    member: members[0],
    coachId: 'coach-001',
    rating: 5,
    courseRating: 5,
    coachRating: 5,
    content: '超棒的动感单车课！教练特别有活力，全程都在鼓励大家，坚持下来真的很有成就感！',
    isBadReview: false,
    affectsPriority: false,
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString()
  },
  {
    id: 'review-007',
    scheduleId: 'schedule-007',
    courseId: 'course-003',
    memberId: 'member-002',
    member: members[1],
    coachId: 'coach-001',
    rating: 5,
    courseRating: 5,
    coachRating: 5,
    content: '李教练的私教课真的是物超所值，不仅教动作，还会讲解原理，让我对健身有了全新的认识。',
    isBadReview: false,
    affectsPriority: false,
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString()
  }
];

export const getReviewStats = () => {
  const total = reviews.length;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  const average = total > 0 ? (sum / total).toFixed(1) : '0';
  const fiveStar = reviews.filter(r => r.rating === 5).length;
  const fourStar = reviews.filter(r => r.rating === 4).length;
  const threeStar = reviews.filter(r => r.rating === 3).length;
  const twoStar = reviews.filter(r => r.rating === 2).length;
  const oneStar = reviews.filter(r => r.rating === 1).length;
  const badReviews = reviews.filter(r => r.isBadReview).length;

  return {
    total,
    average,
    fiveStar,
    fourStar,
    threeStar,
    twoStar,
    oneStar,
    badReviews
  };
};
