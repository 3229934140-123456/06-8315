import React, { useState, useEffect } from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import RatingStars from '@/components/RatingStars';
import { fetchScheduleDetail } from '@/services/course';
import { createBooking, cancelBooking } from '@/services/booking';
import type { Schedule } from '@/types';
import { courseTypeLabels, difficultyLabels, formatDisplayDate } from '@/utils/date';
import styles from './index.module.scss';

const CourseDetailPage: React.FC = () => {
  const router = useRouter();
  const scheduleId = router.params.id;
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooked, setIsBooked] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const loadSchedule = async () => {
    if (!scheduleId) return;
    setIsLoading(true);
    try {
      const data = await fetchScheduleDetail(scheduleId);
      setSchedule(data || null);
      console.log('[CourseDetail] Loaded schedule:', data?.course.name);
    } catch (error) {
      console.error('[CourseDetail] Load schedule error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSchedule();
  }, [scheduleId]);

  useDidShow(() => {
    loadSchedule();
  });

  const handleBook = async () => {
    if (!schedule) return;
    setIsProcessing(true);
    try {
      Taro.showLoading({ title: '预约中...' });
      await createBooking(schedule.id);
      Taro.hideLoading();
      setIsBooked(true);
      Taro.showToast({ title: '预约成功', icon: 'success' });
    } catch (error) {
      console.error('[CourseDetail] Book error:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '预约失败', icon: 'none' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!schedule) return;
    Taro.showModal({
      title: '确认取消',
      content: '确定要取消这个预约吗？',
      success: async (res) => {
        if (res.confirm) {
          setIsProcessing(true);
          try {
            Taro.showLoading({ title: '取消中...' });
            await cancelBooking('booking-id');
            Taro.hideLoading();
            setIsBooked(false);
            Taro.showToast({ title: '取消成功', icon: 'success' });
          } catch (error) {
            console.error('[CourseDetail] Cancel error:', error);
            Taro.hideLoading();
            Taro.showToast({ title: '取消失败', icon: 'none' });
          } finally {
            setIsProcessing(false);
          }
        }
      }
    });
  };

  if (isLoading) {
    return (
      <View className={styles.page}>
        <View className={styles.loading}>加载中...</View>
      </View>
    );
  }

  if (!schedule) {
    return (
      <View className={styles.page}>
        <View className={styles.loading}>课程不存在</View>
      </View>
    );
  }

  const isFull = schedule.bookedCount >= schedule.capacity;
  const canBook = !isFull && !isBooked;

  return (
    <View className={styles.page}>
      <View className={styles.banner}>
        <View className={styles.bannerContent}>
          <Text className={styles.courseName}>{schedule.course.name}</Text>
          <View className={styles.courseTags}>
            <Text className={styles.tag}>{courseTypeLabels[schedule.course.type]}</Text>
            <Text className={styles.tag}>{difficultyLabels[schedule.course.difficulty]}</Text>
            <Text className={styles.tag}>{schedule.course.duration}分钟</Text>
          </View>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.card}>
          <Text className={styles.sectionTitle}>课程信息</Text>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>时间</Text>
            <Text className={styles.infoValue}>
              {formatDisplayDate(schedule.date)} {schedule.startTime} - {schedule.endTime}
            </Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>地点</Text>
            <Text className={styles.infoValue}>{schedule.location}</Text>
          </View>
          <View className={styles.capacitySection}>
            <Text className={styles.capacityText}>预约名额</Text>
            <Text className={styles.capacityValue}>
              {schedule.bookedCount} / {schedule.capacity}
            </Text>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>授课教练</Text>
          <View className={styles.coachCard}>
            <Image
              className={styles.avatar}
              src={schedule.coach.avatar}
              mode='aspectFill'
              onError={(e) => console.error('[CourseDetail] Avatar load error:', e)}
            />
            <View className={styles.coachInfo}>
              <Text className={styles.coachName}>{schedule.coach.name}</Text>
              <Text className={styles.coachSpecialty}>{schedule.coach.specialty}</Text>
              <RatingStars rating={Math.round(schedule.coach.rating)} showText />
            </View>
          </View>
        </View>

        <View className={styles.card}>
          <Text className={styles.sectionTitle}>课程介绍</Text>
          <Text className={styles.description}>{schedule.course.description}</Text>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.priceInfo}>
          <Text className={styles.priceLabel}>
            {isFull ? '已满员' : isBooked ? '已预约' : '立即预约'}
          </Text>
          <Text className={styles.priceValue}>
            {schedule.course.type === 'personal' ? '扣1课时' : '免费'}
          </Text>
        </View>
        {isBooked ? (
          <Button
            className={styles.cancelButton}
            onClick={handleCancel}
            disabled={isProcessing}
          >
            {isProcessing ? '处理中...' : '取消预约'}
          </Button>
        ) : (
          <Button
            className={classnames(styles.bookButton, !canBook && styles.disabled)}
            onClick={handleBook}
            disabled={!canBook || isProcessing}
          >
            {isProcessing ? '预约中...' : isFull ? '已满员' : '立即预约'}
          </Button>
        )}
      </View>
    </View>
  );
};

export default CourseDetailPage;
