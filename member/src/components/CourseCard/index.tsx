import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Schedule } from '@/types';
import { courseTypeLabels, difficultyLabels } from '@/utils/date';
import styles from './index.module.scss';

interface CourseCardProps {
  schedule: Schedule;
  onClick?: () => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ schedule, onClick }) => {
  const progress = (schedule.bookedCount / schedule.capacity) * 100;
  const isFull = schedule.bookedCount >= schedule.capacity;

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      Taro.navigateTo({
        url: `/pages/course-detail/index?id=${schedule.id}`
      });
    }
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <View className={styles.courseInfo}>
          <Text className={styles.courseName}>{schedule.course.name}</Text>
          <View className={styles.tagRow}>
            <Text className={classnames(styles.typeTag, styles[schedule.course.type])}>
              {courseTypeLabels[schedule.course.type]}
            </Text>
            <Text className={styles.difficultyTag}>
              {difficultyLabels[schedule.course.difficulty]}
            </Text>
          </View>
        </View>
        <View className={styles.timeInfo}>
          <Text className={styles.time}>{schedule.startTime}</Text>
          <Text className={styles.duration}>{schedule.course.duration}分钟</Text>
        </View>
      </View>

      <View className={styles.content}>
        <View className={styles.coachInfo}>
          <Image
            className={styles.avatar}
            src={schedule.coach.avatar}
            mode='aspectFill'
            onError={(e) => console.error('[CourseCard] Image load error:', e)}
          />
          <View className={styles.coachDetail}>
            <Text className={styles.coachName}>{schedule.coach.name}</Text>
            <Text className={styles.rating}>★ {schedule.coach.rating}</Text>
          </View>
        </View>
        <View className={styles.capacityInfo}>
          <Text className={styles.capacity}>
            {isFull ? '已满员' : `${schedule.bookedCount}/${schedule.capacity}人`}
          </Text>
          <Text className={styles.location}>{schedule.location}</Text>
        </View>
      </View>

      <View className={styles.progressBar}>
        <View className={styles.progressFill} style={{ width: `${Math.min(progress, 100)}%` }} />
      </View>
    </View>
  );
};

export default CourseCard;
