import { Review } from '../types';
import { reviews, getReviewStats } from '../data/reviews';

export const reviewService = {
  getMyReviews: async (page = 1, pageSize = 10): Promise<{ list: Review[]; total: number; stats: ReturnType<typeof getReviewStats> }> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return {
      list: reviews.slice(start, end),
      total: reviews.length,
      stats: getReviewStats()
    };
  },

  getReviewById: async (id: string): Promise<Review | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return reviews.find(r => r.id === id);
  },

  replyReview: async (reviewId: string, reply: string): Promise<boolean> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    return true;
  },

  getBadReviews: async (): Promise<Review[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return reviews.filter(r => r.isBadReview);
  }
};
