import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import EmptyState from '@/components/EmptyState';
import { fetchNotifications, markNotificationRead } from '@/services/member';
import type { Notification } from '@/types';
import styles from './index.module.scss';

const typeIcons: Record<string, string> = {
  booking_reminder: '⏰',
  renewal_reminder: '🔔',
  lesson_reminder: '📦',
  system: '📢'
};

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const data = await fetchNotifications();
      setNotifications(data);
      console.log('[NotificationsPage] Loaded notifications:', data.length);
    } catch (error) {
      console.error('[NotificationsPage] Load notifications error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  useDidShow(() => {
    loadNotifications();
  });

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read) {
      try {
        await markNotificationRead(notification.id);
        setNotifications(prev =>
          prev.map(n =>
            n.id === notification.id ? { ...n, read: true } : n
          )
        );
      } catch (error) {
        console.error('[NotificationsPage] Mark read error:', error);
      }
    }
  };

  const formatTime = (timeStr: string): string => {
    const date = new Date(timeStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
    }
  };

  return (
    <ScrollView className={styles.page} scrollY>
      {isLoading ? (
        <View />
      ) : notifications.length > 0 ? (
        <View className={styles.notificationList}>
          {notifications.map((notification) => (
            <View
              key={notification.id}
              className={classnames(styles.notificationItem, !notification.read && styles.unread)}
              onClick={() => handleNotificationClick(notification)}
            >
              <View className={styles.notificationHeader}>
                <View className={styles.notificationType}>
                  <Text className={styles.typeIcon}>
                    {typeIcons[notification.type] || '📢'}
                  </Text>
                  <Text className={styles.typeTitle}>{notification.title}</Text>
                  {!notification.read && <View className={styles.unreadDot} />}
                </View>
                <Text className={styles.notificationTime}>
                  {formatTime(notification.createdAt)}
                </Text>
              </View>
              <Text className={styles.notificationContent}>
                {notification.content}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View className={styles.empty}>
          <EmptyState
            icon="🔕"
            title="暂无通知"
            description="您还没有收到任何通知消息"
          />
        </View>
      )}
    </ScrollView>
  );
};

export default NotificationsPage;
