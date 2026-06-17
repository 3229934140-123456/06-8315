import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import classnames from 'classnames';
import BookingCard from '@/components/BookingCard';
import EmptyState from '@/components/EmptyState';
import { fetchUserBookings, cancelBooking } from '@/services/booking';
import type { Booking } from '@/types';
import styles from './index.module.scss';

const tabs = [
  { key: 'confirmed', label: '待上课' },
  { key: 'completed', label: '已完成' },
  { key: 'cancelled', label: '已取消' }
];

const BookingsPage: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>('confirmed');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await fetchUserBookings(activeTab);
      setBookings(data);
      console.log('[BookingsPage] Loaded bookings:', data.length);
    } catch (error) {
      console.error('[BookingsPage] Load bookings error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useDidShow(() => {
    loadBookings();
  });

  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  const handleCancel = async (bookingId: string) => {
    try {
      Taro.showLoading({ title: '取消中...' });
      await cancelBooking(bookingId);
      Taro.hideLoading();
      Taro.showToast({ title: '取消成功', icon: 'success' });
      loadBookings();
    } catch (error) {
      console.error('[BookingsPage] Cancel booking error:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '取消失败', icon: 'none' });
    }
  };

  const handleReview = (booking: Booking) => {
    Taro.navigateTo({
      url: `/pages/review/index?scheduleId=${booking.schedule.id}&bookingId=${booking.id}`
    });
  };

  const handlePullDownRefresh = () => {
    loadBookings().finally(() => {
      Taro.stopPullDownRefresh();
    });
  };

  const emptyMessages: Record<string, { icon: string; title: string; description: string }> = {
    confirmed: {
      icon: '📝',
      title: '暂无待上课',
      description: '快去课程表预约喜欢的课程吧'
    },
    completed: {
      icon: '✅',
      title: '暂无已完成课程',
      description: '完成的课程会显示在这里'
    },
    cancelled: {
      icon: '❌',
      title: '暂无取消记录',
      description: '取消的预约会显示在这里'
    }
  };

  const emptyMsg = emptyMessages[activeTab];

  return (
    <ScrollView
      className={styles.page}
      scrollY
      refresherEnabled
      refresherTriggered={isLoading}
      onRefresherRefresh={handlePullDownRefresh}
    >
      <View className={styles.tabs}>
        {tabs.map((tab) => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.active)}
            onClick={() => handleTabChange(tab.key)}
          >
            {tab.label}
          </View>
        ))}
      </View>

      {isLoading ? (
        <View className={styles.loading}>加载中...</View>
      ) : bookings.length > 0 ? (
        <View className={styles.bookingList}>
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
              onReview={handleReview}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          icon={emptyMsg.icon}
          title={emptyMsg.title}
          description={emptyMsg.description}
        />
      )}
    </ScrollView>
  );
};

export default BookingsPage;
