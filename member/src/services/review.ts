import type { Review } from '@/types';

export const submitReview = async (scheduleId: string, rating: number, content: string): Promise<Review> => {
  console.log('[ReviewService] submitReview:', scheduleId, rating);
  await new Promise(resolve => setTimeout(resolve, 500));
  const review: Review = {
    id: `review-${Date.now()}`,
    schedule: {} as any,
    coach: {} as any,
    rating,
    content,
    createdAt: new Date().toISOString()
  };
  return review;
};

export const fetchUserReviews = async (): Promise<Review[]> => {
  console.log('[ReviewService] fetchUserReviews');
  await new Promise(resolve => setTimeout(resolve, 300));
  return [];
};
