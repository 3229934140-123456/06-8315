import React from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { Attendee } from '../../types';
import { formatTime } from '../../utils/date';

interface AttendeeCardProps {
  attendee: Attendee;
  onCheckIn?: (id: string) => void;
  onMarkNoShow?: (id: string) => void;
  showActions?: boolean;
}

const AttendeeCard: React.FC<AttendeeCardProps> = ({
  attendee,
  onCheckIn,
  onMarkNoShow,
  showActions = true
}) => {
  const statusMap: Record<string, { text: string; color: string; bg: string }> = {
    booked: { text: '已预约', color: '#165DFF', bg: 'rgba(22, 93, 255, 0.1)' },
    checked_in: { text: '已签到', color: '#00B42A', bg: 'rgba(0, 180, 42, 0.1)' },
    no_show: { text: '未到', color: '#F53F3F', bg: 'rgba(245, 63, 63, 0.1)' },
    cancelled: { text: '已取消', color: '#86909C', bg: 'rgba(134, 144, 156, 0.1)' }
  };

  const statusConfig = statusMap[attendee.status];

  const handleCheckIn = () => {
    if (onCheckIn && attendee.status === 'booked') {
      onCheckIn(attendee.id);
    }
  };

  const handleNoShow = () => {
    if (onMarkNoShow && attendee.status === 'booked') {
      Taro.showModal({
        title: '确认标记',
        content: `确定标记${attendee.member.name}为未到吗？`,
        success: (res) => {
          if (res.confirm) {
            onMarkNoShow(attendee.id);
          }
        }
      });
    }
  };

  return (
    <View className={styles.card}>
      <View className={styles.left}>
        <Image
          className={styles.avatar}
          src={attendee.member.avatar}
          mode="aspectFill"
        />
        <View className={styles.info}>
          <Text className={styles.name}>{attendee.member.name}</Text>
          <Text className={styles.phone}>{attendee.member.phone}</Text>
          {attendee.checkedInAt && (
            <Text className={styles.checkInTime}>
              签到时间：{formatTime(attendee.checkedInAt)}
            </Text>
          )}
        </View>
      </View>

      <View className={styles.right}>
        <View className={styles.status} style={{ background: statusConfig.bg, color: statusConfig.color }}>
          {statusConfig.text}
        </View>

        {showActions && attendee.status === 'booked' && (
          <View className={styles.actions}>
            <Button
              className={`${styles.actionBtn} ${styles.checkInBtn}`}
              onClick={handleCheckIn}
            >
              签到
            </Button>
            <Button
              className={`${styles.actionBtn} ${styles.noShowBtn}`}
              onClick={handleNoShow}
            >
              未到
            </Button>
          </View>
        )}
      </View>
    </View>
  );
};

export default AttendeeCard;
