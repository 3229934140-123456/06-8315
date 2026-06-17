import React from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { Booking } from '@/types';
import { bookingStatusLabels, getShortDate, courseTypeLabels } from '@/utils/date';
import styles from './index.module.scss';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (id: string) => void;
  onReview?: (booking: Booking) => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, onCancel, onReview }) => {
  const { month, day, weekDay } = getShortDate(booking.schedule.date);

  const handleCancel = () => {
    Taro.showModal({
      title: '确认取消',
      content: '确定要取消这个预约吗？',
      success: (res) => {
        if (res.confirm && onCancel) {
          onCancel(booking.id);
        }
      }
    });
  };

  const handleReview = () => {
    if (onReview) {
      onReview(booking);
    } else {
      Taro.navigateTo({
        url: `/pages/review/index?scheduleId=${booking.schedule.id}`
      });
    }
  };

  const showCancelButton = booking.status === 'confirmed';
  const showReviewButton = booking.status === 'completed';

  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <Text className={styles.courseName}>{booking.schedule.course.name}</Text>
        <Text className={classnames(styles.statusTag, styles[booking.status])}>
          {bookingStatusLabels[booking.status]}
        </Text>
      </View>

      <View className={styles.content}>
        <View className={styles.dateSection}>
          <Text className={styles.date}>{day}</Text>
          <Text className={styles.weekDay}>{month}月 周{weekDay}</Text>
        </View>
        <View className={styles.infoSection}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>时间</Text>
            <Text className={styles.infoValue}>
              {booking.schedule.startTime} - {booking.schedule.endTime}
            </Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>地点</Text>
            <Text className={styles.infoValue}>{booking.schedule.location}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>教练</Text>
            <View className={styles.coachInfo}>
              <Image
                className={styles.avatar}
                src={booking.schedule.coach.avatar}
                mode='aspectFill'
                onError={(e) => console.error('[BookingCard] Image load error:', e)}
              />
              <Text className={styles.coachName}>{booking.schedule.coach.name}</Text>
            </View>
          </View>
        </View>
      </View>

      {(showCancelButton || showReviewButton) && (
        <View className={styles.actionSection}>
          {showCancelButton && (
            <Button className={classnames(styles.actionButton, styles.outline)} onClick={handleCancel}>
              取消预约
            </Button>
          )}
          {showReviewButton && (
            <Button className={classnames(styles.actionButton, styles.primary)} onClick={handleReview}>
              去评价
            </Button>
          )}
        </View>
      )}
    </View>
  );
};

export default BookingCard;
