import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { useUser } from '@/store/user';
import DatePicker from '@/components/DatePicker';
import CourseCard from '@/components/CourseCard';
import EmptyState from '@/components/EmptyState';
import { fetchSchedules } from '@/services/course';
import type { Schedule } from '@/types';
import { formatDate, getDaysRemaining, courseTypeLabels } from '@/utils/date';
import styles from './index.module.scss';

const courseTypes = [
  { key: 'all', label: '全部' },
  { key: 'yoga', label: '瑜伽' },
  { key: 'cycling', label: '动感单车' },
  { key: 'personal', label: '私教课' },
  { key: 'aerobic', label: '有氧操' }
];

const HomePage: React.FC = () => {
  const { user, loading } = useUser();
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const [selectedType, setSelectedType] = useState<string>('all');
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadSchedules = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchSchedules(selectedDate, selectedType);
      setSchedules(data);
      console.log('[HomePage] Loaded schedules:', data.length);
    } catch (error) {
      console.error('[HomePage] Load schedules error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate, selectedType]);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  useDidShow(() => {
    loadSchedules();
  });

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
  };

  const handleRenew = () => {
    Taro.navigateTo({
      url: '/pages/renewal/index'
    });
  };

  const handlePullDownRefresh = () => {
    loadSchedules().finally(() => {
      Taro.stopPullDownRefresh();
    });
  };

  useEffect(() => {
    Taro.eventCenter.on('onPullDownRefresh', handlePullDownRefresh);
    return () => {
      Taro.eventCenter.off('onPullDownRefresh', handlePullDownRefresh);
    };
  }, [handlePullDownRefresh]);

  const daysRemaining = user?.memberProfile
    ? getDaysRemaining(user.memberProfile.membershipExpireDate)
    : 0;
  const showExpireWarning = daysRemaining <= 7 && daysRemaining > 0;

  return (
    <ScrollView
      className={styles.page}
      scrollY
      refresherEnabled
      refresherTriggered={isLoading}
      onRefresherRefresh={handlePullDownRefresh}
    >
      <View className={styles.header}>
        <Text className={styles.greeting}>
          你好，{user?.name || '会员'}
        </Text>
        <Text className={styles.subGreeting}>
          {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
        </Text>

        {user?.memberProfile && (
          <View className={styles.memberCard}>
            <View className={styles.memberInfo}>
              <Text className={styles.memberType}>
                {user.memberProfile.membershipType}
              </Text>
              <Text className={styles.expireInfo}>
                {showExpireWarning
                  ? `还剩 ${daysRemaining} 天到期，点击续费`
                  : `有效期至 ${user.memberProfile.membershipExpireDate}`}
              </Text>
            </View>
            <Button className={styles.renewButton} onClick={handleRenew}>
              {showExpireWarning ? '立即续费' : '查看详情'}
            </Button>
          </View>
        )}
      </View>

      <DatePicker
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        days={7}
      />

      <View className={styles.filterSection}>
        <ScrollView scrollX enhanced showScrollbar={false}>
          <View className={styles.filterTags}>
            {courseTypes.map((type) => (
              <View
                key={type.key}
                className={classnames(styles.filterTag, selectedType === type.key && styles.active)}
                onClick={() => handleTypeChange(type.key)}
              >
                {type.label}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <Text className={styles.sectionTitle}>今日课程</Text>

      {isLoading ? (
        <View className={styles.loading}>加载中...</View>
      ) : schedules.length > 0 ? (
        <View className={styles.courseList}>
          {schedules.map((schedule) => (
            <CourseCard key={schedule.id} schedule={schedule} />
          ))}
        </View>
      ) : (
        <EmptyState
          icon="📅"
          title="暂无课程"
          description="当天暂无该类型的课程，请选择其他日期或类型"
        />
      )}
    </ScrollView>
  );
};

export default HomePage;
