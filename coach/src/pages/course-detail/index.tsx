import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Button, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { Schedule, Attendee } from '../../types';
import { scheduleService } from '../../services/schedule';
import AttendeeCard from '../../components/AttendeeCard';
import EmptyState from '../../components/EmptyState';
import RatingStars from '../../components/RatingStars';
import { formatDate } from '../../utils/date';

const CourseDetailPage: React.FC = () => {
  const router = useRouter();
  const scheduleId = router.params.id as string;
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'checked_in' | 'booked'>('all');
  const [qrCodeVisible, setQrCodeVisible] = useState(false);
  const [qrCodeData, setQrCodeData] = useState('');

  const fetchData = useCallback(async () => {
    if (!scheduleId) return;
    setLoading(true);
    try {
      const data = await scheduleService.getScheduleById(scheduleId);
      if (data) {
        setSchedule(data);
      } else {
        Taro.showToast({ title: '课程不存在', icon: 'none' });
      }
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  }, [scheduleId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCheckIn = async (attendeeId: string) => {
    Taro.showLoading({ title: '签到中...' });
    try {
      await scheduleService.updateAttendeeStatus(attendeeId, 'checked_in');
      Taro.hideLoading();
      Taro.showToast({ title: '签到成功', icon: 'success' });
      fetchData();
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '签到失败', icon: 'none' });
    }
  };

  const handleMarkNoShow = async (attendeeId: string) => {
    Taro.showLoading({ title: '标记中...' });
    try {
      await scheduleService.updateAttendeeStatus(attendeeId, 'no_show');
      Taro.hideLoading();
      Taro.showToast({ title: '标记成功', icon: 'success' });
      fetchData();
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '标记失败', icon: 'none' });
    }
  };

  const handleGenerateQR = async () => {
    if (!scheduleId) return;
    Taro.showLoading({ title: '生成中...' });
    try {
      const data = await scheduleService.generateQRCode(scheduleId);
      setQrCodeData(data);
      setQrCodeVisible(true);
      Taro.hideLoading();
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '生成失败', icon: 'none' });
    }
  };

  const getFilteredAttendees = (): Attendee[] => {
    if (!schedule?.attendees) return [];
    switch (activeTab) {
      case 'checked_in':
        return schedule.attendees.filter(a => a.status === 'checked_in');
      case 'booked':
        return schedule.attendees.filter(a => a.status === 'booked');
      default:
        return schedule.attendees;
    }
  };

  const filteredAttendees = getFilteredAttendees();

  if (loading && !schedule) {
    return (
      <View className={styles.loading}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (!schedule) {
    return (
      <View className={styles.empty}>
        <EmptyState icon="❌" title="课程不存在" description="请返回重试" />
      </View>
    );
  }

  const typeColors: Record<string, { bg: string; text: string; label: string }> = {
    yoga: { bg: 'rgba(114, 46, 209, 0.1)', text: '#722ED1', label: '瑜伽' },
    cycling: { bg: 'rgba(245, 63, 63, 0.1)', text: '#F53F3F', label: '动感单车' },
    personal: { bg: 'rgba(22, 93, 255, 0.1)', text: '#165DFF', label: '私教课' },
    aerobic: { bg: 'rgba(15, 198, 194, 0.1)', text: '#0FC6C2', label: '有氧操' }
  };

  const courseType = schedule.course?.type || 'yoga';
  const typeConfig = typeColors[courseType];
  const checkedInCount = schedule.attendees?.filter(a => a.status === 'checked_in').length || 0;

  return (
    <View className={styles.page}>
      <View className={styles.banner}>
        <Image
          className={styles.bannerImage}
          src={schedule.course?.image}
          mode="aspectFill"
        />
        <View className={styles.bannerOverlay} />
        <View className={styles.bannerContent}>
          <View className={styles.typeTag} style={{ background: typeConfig.bg, color: typeConfig.text }}>
            {typeConfig.label}
          </View>
          <Text className={styles.courseName}>{schedule.course?.name}</Text>
          <Text className={styles.courseTime}>
            {formatDate(schedule.date)} {schedule.startTime} - {schedule.endTime}
          </Text>
        </View>
      </View>

      <ScrollView className={styles.content} scrollY>
        <View className={styles.infoCard}>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>📍 上课地点</Text>
            <Text className={styles.infoValue}>{schedule.location}</Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>👥 预约人数</Text>
            <Text className={styles.infoValue}>
              <Text className={styles.highlight}>{schedule.bookedCount}</Text> / {schedule.capacity}人
            </Text>
          </View>
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>✅ 已签到</Text>
            <Text className={styles.infoValue}>
              <Text className={styles.success}>{checkedInCount}</Text> 人
            </Text>
          </View>
        </View>

        <View className={styles.coachCard}>
          <Text className={styles.sectionTitle}>课程介绍</Text>
          <Text className={styles.description}>{schedule.course?.description}</Text>
        </View>

        <View className={styles.attendanceSection}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>预约名单</Text>
            <View className={styles.attendanceTabs}>
              <Text
                className={`${styles.attendanceTab} ${activeTab === 'all' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('all')}
              >
                全部
              </Text>
              <Text
                className={`${styles.attendanceTab} ${activeTab === 'checked_in' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('checked_in')}
              >
                已签到
              </Text>
              <Text
                className={`${styles.attendanceTab} ${activeTab === 'booked' ? styles.activeTab : ''}`}
                onClick={() => setActiveTab('booked')}
              >
                待签到
              </Text>
            </View>
          </View>

          {filteredAttendees.length === 0 ? (
            <EmptyState
              icon="👥"
              title="暂无预约"
              description="此课程暂无会员预约"
            />
          ) : (
            filteredAttendees.map((attendee) => (
              <AttendeeCard
                key={attendee.id}
                attendee={attendee}
                onCheckIn={handleCheckIn}
                onMarkNoShow={handleMarkNoShow}
                showActions={schedule.status === 'in_progress' || schedule.status === 'scheduled'}
              />
            ))
          )}
        </View>
      </ScrollView>

      <View className={styles.footer}>
        <Button
          className={`${styles.footerBtn} ${styles.secondaryBtn}`}
          onClick={handleGenerateQR}
        >
          生成签到码
        </Button>
      </View>

      {qrCodeVisible && (
        <View className={styles.qrModal} onClick={() => setQrCodeVisible(false)}>
          <View className={styles.qrContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.qrTitle}>会员签到码</Text>
            <View className={styles.qrCode}>
              <Text className={styles.qrIcon}>📱</Text>
            </View>
            <Text className={styles.qrData}>{qrCodeData}</Text>
            <Text className={styles.qrTip}>请让会员扫描此二维码完成签到</Text>
            <Button
              className={styles.closeBtn}
              onClick={() => setQrCodeVisible(false)}
            >
              关闭
            </Button>
          </View>
        </View>
      )}
    </View>
  );
};

export default CourseDetailPage;
