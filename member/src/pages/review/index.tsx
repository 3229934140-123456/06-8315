import React, { useState } from 'react';
import { View, Text, Textarea, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import RatingStars from '@/components/RatingStars';
import { submitReview } from '@/services/review';
import { formatDisplayDate } from '@/utils/date';
import styles from './index.module.scss';

const ReviewPage: React.FC = () => {
  const router = useRouter();
  const scheduleId = router.params.scheduleId;
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const ratingHints = ['很差', '较差', '一般', '满意', '非常满意'];

  const handleSubmit = async () => {
    if (!content.trim()) {
      Taro.showToast({ title: '请输入评价内容', icon: 'none' });
      return;
    }
    if (!scheduleId) {
      Taro.showToast({ title: '参数错误', icon: 'none' });
      return;
    }

    setIsSubmitting(true);
    try {
      Taro.showLoading({ title: '提交中...' });
      await submitReview(scheduleId, rating, content);
      Taro.hideLoading();
      Taro.showToast({ title: '评价成功', icon: 'success' });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1500);
    } catch (error) {
      console.error('[ReviewPage] Submit error:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '提交失败', icon: 'none' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View className={styles.page}>
      <View className={styles.courseCard}>
        <Text className={styles.courseName}>流瑜伽</Text>
        <Text className={styles.courseInfo}>
          {formatDisplayDate(new Date().toISOString().split('T')[0])} 09:00 - 10:00 · 李教练
        </Text>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>课程评分</Text>
        <View className={styles.ratingSection}>
          <Text className={styles.ratingLabel}>请对本次课程进行评分</Text>
          <RatingStars
            rating={rating}
            readonly={false}
            onChange={setRating}
            showText={false}
          />
          <Text className={styles.ratingValue}>{rating} 分</Text>
          <Text className={styles.ratingHint}>{ratingHints[rating - 1]}</Text>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>评价内容</Text>
        <Textarea
          className={styles.textarea}
          placeholder='请分享您的上课体验，帮助其他会员选择合适的课程...'
          value={content}
          onInput={(e) => setContent(e.detail.value)}
          maxlength={500}
          autoHeight
        />
        <Text className={styles.wordCount}>{content.length}/500</Text>
      </View>

      <View className={styles.bottomBar}>
        <Button
          className={classnames(styles.submitButton, (!content.trim() || isSubmitting) && styles.disabled)}
          onClick={handleSubmit}
          disabled={!content.trim() || isSubmitting}
        >
          {isSubmitting ? '提交中...' : '提交评价'}
        </Button>
      </View>
    </View>
  );
};

export default ReviewPage;
