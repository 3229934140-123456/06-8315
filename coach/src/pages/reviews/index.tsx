import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import styles from './index.module.scss';
import { Review } from '../../types';
import { reviewService } from '../../services/review';
import RatingStars from '../../components/RatingStars';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/date';

const ReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    average: '0',
    fiveStar: 0,
    fourStar: 0,
    threeStar: 0,
    twoStar: 0,
    oneStar: 0,
    badReviews: 0
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reviewService.getMyReviews(1, 50);
      setReviews(data.list);
      setStats(data.stats);
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
      Taro.stopPullDownRefresh();
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  usePullDownRefresh(() => {
    fetchData();
  });

  const getRatingPercent = (count: number): number => {
    if (stats.total === 0) return 0;
    return (count / stats.total) * 100;
  };

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.scoreSection}>
          <View className={styles.scoreLeft}>
            <Text className={styles.scoreValue}>{stats.average}</Text>
            <RatingStars rating={parseFloat(stats.average)} size={32} />
            <Text className={styles.scoreLabel}>综合评分</Text>
          </View>
          <View className={styles.scoreRight}>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = star === 5 ? stats.fiveStar :
                           star === 4 ? stats.fourStar :
                           star === 3 ? stats.threeStar :
                           star === 2 ? stats.twoStar : stats.oneStar;
              return (
                <View key={star} className={styles.ratingRow}>
                  <Text className={styles.starLabel}>{star}星</Text>
                  <View className={styles.ratingBar}>
                    <View
                      className={styles.ratingFill}
                      style={{ width: `${getRatingPercent(count)}%` }}
                    />
                  </View>
                  <Text className={styles.starCount}>{count}</Text>
                </View>
              );
            })}
          </View>
        </View>

        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{stats.total}</Text>
            <Text className={styles.statLabel}>总评价</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{stats.badReviews}</Text>
            <Text className={styles.statLabel}>差评</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{getRatingPercent(stats.fiveStar + stats.fourStar).toFixed(0)}%</Text>
            <Text className={styles.statLabel}>好评率</Text>
          </View>
        </View>
      </View>

      <ScrollView
        className={styles.content}
        scrollY
        refresherEnabled
        refresherTriggered={loading}
        onRefresherRefresh={fetchData}
      >
        <View className={styles.listContainer}>
          {reviews.length === 0 ? (
            <EmptyState
              icon="⭐"
              title="暂无评价"
              description="还没有收到会员的评价，继续加油~"
            />
          ) : (
            reviews.map((review) => (
              <View key={review.id} className={styles.reviewCard}>
                <View className={styles.reviewHeader}>
                  <View className={styles.memberInfo}>
                    <Image
                      className={styles.memberAvatar}
                      src={review.member?.avatar}
                      mode="aspectFill"
                    />
                    <View className={styles.memberText}>
                      <Text className={styles.memberName}>{review.member?.name}</Text>
                      <Text className={styles.reviewDate}>{formatDate(review.createdAt)}</Text>
                    </View>
                  </View>
                  <View className={styles.reviewRight}>
                    <RatingStars rating={review.rating} size={24} />
                    {review.isBadReview && (
                      <View className={styles.badReviewTag}>差评</View>
                    )}
                  </View>
                </View>

                <View className={styles.reviewContent}>
                  <View className={styles.ratingDetail}>
                    <Text className={styles.ratingLabel}>课程：</Text>
                    <RatingStars rating={review.courseRating} size={20} />
                  </View>
                  <View className={styles.ratingDetail}>
                    <Text className={styles.ratingLabel}>教学：</Text>
                    <RatingStars rating={review.coachRating} size={20} />
                  </View>
                  <Text className={styles.reviewText}>{review.content}</Text>
                </View>

                {review.isBadReview && review.affectsPriority && (
                  <View className={styles.warningBox}>
                    <Text className={styles.warningText}>⚠️ 此差评已影响您的排课优先级</Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default ReviewsPage;
