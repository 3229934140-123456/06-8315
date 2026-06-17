import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { Schedule } from '../../types';
import RatingStars from '../RatingStars';

interface ScheduleCardProps {
  schedule: Schedule;
  onPress?: () => void;
}

const ScheduleCard: React.FC<ScheduleCardProps> = ({ schedule, onPress }) => {
  const typeColors: Record<string, { bg: string; text: string; label: string }> = {
    yoga: { bg: 'rgba(114, 46, 209, 0.1)', text: '#722ED1', label: '瑜伽' },
    cycling: { bg: 'rgba(245, 63, 63, 0.1)', text: '#F53F3F', label: '动感单车' },
    personal: { bg: 'rgba(22, 93, 255, 0.1)', text: '#165DFF', label: '私教课' },
    aerobic: { bg: 'rgba(15, 198, 194, 0.1)', text: '#0FC6C2', label: '有氧操' }
  };

  const statusMap: Record<string, { text: string; color: string }> = {
    scheduled: { text: '待上课', color: '#165DFF' },
    in_progress: { text: '进行中', color: '#FF7D00' },
    completed: { text: '已完成', color: '#00B42A' },
    cancelled: { text: '已取消', color: '#86909C' }
  };

  const courseType = schedule.course?.type || 'yoga';
  const typeConfig = typeColors[courseType];
  const statusConfig = statusMap[schedule.status];
  const progress = (schedule.bookedCount / schedule.capacity) * 100;

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      Taro.navigateTo({
        url: `/pages/course-detail/index?id=${schedule.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handlePress}>
      <View className={styles.header}>
        <View className={styles.typeTag} style={{ background: typeConfig.bg, color: typeConfig.text }}>
          {typeConfig.label}
        </View>
        <Text className={styles.statusTag} style={{ color: statusConfig.color }}>
          {statusConfig.text}
        </Text>
      </View>

      <View className={styles.content}>
        <View className={styles.left}>
          <Text className={styles.courseName}>{schedule.course?.name}</Text>
          <View className={styles.infoRow}>
            <Text className={styles.time}>⏰ {schedule.startTime} - {schedule.endTime}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.location}>📍 {schedule.location}</Text>
          </View>
        </View>

        <View className={styles.right}>
          <View className={styles.bookingInfo}>
            <Text className={styles.bookingCount}>
              <Text className={styles.current}>{schedule.bookedCount}</Text>
              <Text className={styles.total}>/{schedule.capacity}</Text>
            </Text>
            <Text className={styles.bookingLabel}>已预约</Text>
          </View>
        </View>
      </View>

      <View className={styles.progressBar}>
        <View className={styles.progressFill} style={{ width: `${progress}%` }} />
      </View>

      {schedule.course?.coach?.coachProfile && (
        <View className={styles.footer}>
          <View className={styles.coachInfo}>
            <Image
              className={styles.coachAvatar}
              src={schedule.course.coach.avatar}
              mode="aspectFill"
            />
            <View className={styles.coachText}>
              <Text className={styles.coachName}>{schedule.course.coach.name}</Text>
              <RatingStars rating={schedule.course.coach.coachProfile.rating} size={24} showText />
            </View>
          </View>
          <Text className={styles.arrow}>›</Text>
        </View>
      )}
    </View>
  );
};

export default ScheduleCard;
