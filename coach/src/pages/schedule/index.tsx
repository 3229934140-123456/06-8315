import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Swiper, SwiperItem } from '@tarojs/components';
import Taro, { usePullDownRefresh } from '@tarojs/taro';
import styles from './index.module.scss';
import { Schedule } from '../../types';
import { scheduleService } from '../../services/schedule';
import DatePicker from '../../components/DatePicker';
import ScheduleCard from '../../components/ScheduleCard';
import EmptyState from '../../components/EmptyState';
import { useUser } from '../../store/user';

const SchedulePage: React.FC = () => {
  const { user } = useUser();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ total: 0, completed: 0, inProgress: 0, scheduled: 0 });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [scheduleData, statsData] = await Promise.all([
        scheduleService.getMySchedules(selectedDate),
        scheduleService.getTodayStats()
      ]);
      setSchedules(scheduleData.sort((a, b) => a.startTime.localeCompare(b.startTime)));
      setStats(statsData);
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setLoading(false);
      Taro.stopPullDownRefresh();
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  usePullDownRefresh(() => {
    fetchData();
  });

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  if (!user) {
    return (
      <View className={styles.loginPrompt}>
        <Text className={styles.loginText}>请先登录</Text>
      </View>
    );
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <Text className={styles.greeting}>👋 你好，{user.name}</Text>
          <Text className={styles.subGreeting}>今天的课程安排如下</Text>
        </View>
      </View>

      <View className={styles.statsContainer}>
        <Swiper
          className={styles.statsSwiper}
          indicatorDots
          autoplay
          interval={4000}
          circular
          indicatorColor="rgba(255,255,255,0.5)"
          indicatorActiveColor="#fff"
        >
          <SwiperItem>
            <View className={`${styles.statCard} ${styles.statBlue}`}>
              <View className={styles.statContent}>
                <View>
                  <Text className={styles.statLabel}>今日排课</Text>
                  <Text className={styles.statValue}>{stats.total}</Text>
                </View>
                <Text className={styles.statIcon}>📅</Text>
              </View>
            </View>
          </SwiperItem>
          <SwiperItem>
            <View className={`${styles.statCard} ${styles.statOrange}`}>
              <View className={styles.statContent}>
                <View>
                  <Text className={styles.statLabel}>进行中</Text>
                  <Text className={styles.statValue}>{stats.inProgress}</Text>
                </View>
                <Text className={styles.statIcon}>🔥</Text>
              </View>
            </View>
          </SwiperItem>
          <SwiperItem>
            <View className={`${styles.statCard} ${styles.statGreen}`}>
              <View className={styles.statContent}>
                <View>
                  <Text className={styles.statLabel}>已完成</Text>
                  <Text className={styles.statValue}>{stats.completed}</Text>
                </View>
                <Text className={styles.statIcon}>✅</Text>
              </View>
            </View>
          </SwiperItem>
        </Swiper>
      </View>

      <DatePicker
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        days={14}
      />

      <ScrollView
        className={styles.content}
        scrollY
        refresherEnabled
        refresherTriggered={loading}
        onRefresherRefresh={fetchData}
      >
        <View className={styles.listContainer}>
          {schedules.length === 0 ? (
            <EmptyState
              icon="📅"
              title="暂无排课"
              description="今天没有课程安排，好好休息吧~"
            />
          ) : (
            schedules.map((schedule) => (
              <ScheduleCard key={schedule.id} schedule={schedule} />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default SchedulePage;
