import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useUser } from '@/store/user';
import { fetchUnreadCount } from '@/services/member';
import { getDaysRemaining } from '@/utils/date';
import { getTotalRemainingLessons } from '@/data/lessons';
import styles from './index.module.scss';

const MinePage: React.FC = () => {
  const { user } = useUser();
  const [unreadCount, setUnreadCount] = useState(0);

  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await fetchUnreadCount();
      setUnreadCount(count);
      console.log('[MinePage] Unread count:', count);
    } catch (error) {
      console.error('[MinePage] Load unread count error:', error);
    }
  }, []);

  useEffect(() => {
    loadUnreadCount();
  }, [loadUnreadCount]);

  useDidShow(() => {
    loadUnreadCount();
  });

  const handleRenew = () => {
    Taro.navigateTo({
      url: '/pages/renewal/index'
    });
  };

  const handleBuyLessons = () => {
    Taro.navigateTo({
      url: '/pages/buy-lesson/index'
    });
  };

  const handleNotifications = () => {
    Taro.navigateTo({
      url: '/pages/notifications/index'
    });
  };

  const handleReviews = () => {
    Taro.showToast({ title: '功能开发中', icon: 'none' });
  };

  const handleLogout = () => {
    Taro.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已退出登录', icon: 'success' });
        }
      }
    });
  };

  const handlePullDownRefresh = () => {
    loadUnreadCount().finally(() => {
      Taro.stopPullDownRefresh();
    });
  };

  const daysRemaining = user?.memberProfile
    ? getDaysRemaining(user.memberProfile.membershipExpireDate)
    : 0;
  const showExpireWarning = daysRemaining <= 7 && daysRemaining > 0;
  const remainingLessons = getTotalRemainingLessons();

  return (
    <View className={styles.page}>
      <View className={styles.userCard}>
        <Image
          className={styles.avatar}
          src={user?.avatar || 'https://picsum.photos/id/1027/200/200'}
          mode='aspectFill'
          onError={(e) => console.error('[MinePage] Avatar load error:', e)}
        />
        <View className={styles.userInfo}>
          <Text className={styles.userName}>{user?.name || '会员用户'}</Text>
          <Text className={styles.userPhone}>{user?.phone || ''}</Text>
        </View>
        <View className={styles.notificationBadge} onClick={handleNotifications}>
          <Text className={styles.icon}>🔔</Text>
          {unreadCount > 0 && (
            <Text className={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
          )}
        </View>
      </View>

      {user?.memberProfile && (
        <View className={styles.membershipCard}>
          <View className={styles.membershipHeader}>
            <Text className={styles.membershipType}>
              {user.memberProfile.membershipType}
            </Text>
            <Text className={styles.membershipTag}>在有效期内</Text>
          </View>
          <View className={styles.expireSection}>
            <Text className={styles.expireInfo}>
              {showExpireWarning ? (
                <Text className={styles.expireWarning}>
                  还剩 {daysRemaining} 天到期，请及时续费
                </Text>
              ) : (
                `有效期至 ${user.memberProfile.membershipExpireDate}`
              )}
            </Text>
            <Button className={styles.renewButton} onClick={handleRenew}>
              立即续费
            </Button>
          </View>
        </View>
      )}

      <View className={styles.statsRow}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{remainingLessons}</Text>
          <Text className={styles.statLabel}>剩余课时</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>12</Text>
          <Text className={styles.statLabel}>已完成课程</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>3</Text>
          <Text className={styles.statLabel}>待评价</Text>
        </View>
      </View>

      <View className={styles.menuCard}>
        <View className={styles.menuItem} onClick={handleBuyLessons}>
          <View className={[styles.menuIcon, styles.iconLessons].join(' ')}>
            <Text>📦</Text>
          </View>
          <View className={styles.menuContent}>
            <Text className={styles.menuTitle}>购买课时包</Text>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        </View>

        <View className={styles.menuItem} onClick={handleReviews}>
          <View className={[styles.menuIcon, styles.iconReviews].join(' ')}>
            <Text>⭐</Text>
          </View>
          <View className={styles.menuContent}>
            <Text className={styles.menuTitle}>我的评价</Text>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        </View>

        <View className={styles.menuItem} onClick={handleNotifications}>
          <View className={[styles.menuIcon, styles.iconNotifications].join(' ')}>
            <Text>📢</Text>
          </View>
          <View className={styles.menuContent}>
            <Text className={styles.menuTitle}>消息通知</Text>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        </View>

        <View className={styles.menuItem} onClick={handleLogout}>
          <View className={[styles.menuIcon, styles.iconLogout].join(' ')}>
            <Text>🚪</Text>
          </View>
          <View className={styles.menuContent}>
            <Text className={styles.menuTitle}>退出登录</Text>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default MinePage;
