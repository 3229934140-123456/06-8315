import React from 'react';
import { View, Text, ScrollView, Button, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { useUser } from '../../store/user';
import RatingStars from '../../components/RatingStars';

const MinePage: React.FC = () => {
  const { user, login, logout, loading } = useUser();

  const handleLogout = () => {
    Taro.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          logout();
          Taro.showToast({ title: '已退出登录', icon: 'success' });
        }
      }
    });
  };

  const handleNavigate = (path: string) => {
    if (!user) {
      Taro.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    Taro.navigateTo({ url: path });
  };

  const menuItems = [
    { icon: '⭐', title: '我的评价', desc: '查看会员的评价反馈', path: '/pages/reviews/index' },
    { icon: '📊', title: '教学数据', desc: '查看历史教学统计', path: '' },
    { icon: '💬', title: '我的消息', desc: '系统通知和消息', path: '' },
    { icon: '⚙️', title: '设置', desc: '账号和偏好设置', path: '' }
  ];

  if (loading) {
    return (
      <View className={styles.loading}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View className={styles.loginPage}>
        <View className={styles.loginContent}>
          <Text className={styles.loginIcon}>🏋️</Text>
          <Text className={styles.loginTitle}>FitHub 教练端</Text>
          <Text className={styles.loginSubtitle}>专业教练的教学管理工具</Text>
          <Button className={styles.loginBtn} onClick={login}>
            登录账号
          </Button>
        </View>
      </View>
    );
  }

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <Image
            className={styles.avatar}
            src={user.avatar}
            mode="aspectFill"
          />
          <View className={styles.userText}>
            <Text className={styles.userName}>{user.name}</Text>
            <View className={styles.ratingRow}>
              <RatingStars rating={user.coachProfile?.rating || 0} size={24} showText />
              <Text className={styles.reviewCount}>({user.coachProfile?.totalReviews || 0}条评价)</Text>
            </View>
            <Text className={styles.userPhone}>{user.phone}</Text>
          </View>
        </View>

        {user.coachProfile && (
          <View className={styles.specialtyTags}>
            {user.coachProfile.specialty.map((item, index) => (
              <Text key={index} className={styles.specialtyTag}>
                {item}
              </Text>
            ))}
          </View>
        )}
      </View>

      <View className={styles.statsSection}>
        <Text className={styles.sectionTitle}>教学数据</Text>
        <View className={styles.statsGrid}>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{user.coachProfile?.totalClasses || 0}</Text>
            <Text className={styles.statLabel}>累计课时</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{user.coachProfile?.experience || 0}年</Text>
            <Text className={styles.statLabel}>教学经验</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{user.coachProfile?.totalReviews || 0}</Text>
            <Text className={styles.statLabel}>收到评价</Text>
          </View>
          <View className={styles.statItem}>
            <Text className={styles.statValue}>{user.coachProfile?.rating?.toFixed(1) || 0}</Text>
            <Text className={styles.statLabel}>综合评分</Text>
          </View>
        </View>
      </View>

      <View className={styles.introSection}>
        <Text className={styles.sectionTitle}>个人简介</Text>
        <Text className={styles.introText}>
          {user.coachProfile?.introduction || '暂无简介'}
        </Text>
      </View>

      <View className={styles.menuSection}>
        {menuItems.map((item, index) => (
          <View
            key={index}
            className={styles.menuItem}
            onClick={() => item.path && handleNavigate(item.path)}
          >
            <View className={styles.menuLeft}>
              <Text className={styles.menuIcon}>{item.icon}</Text>
              <View className={styles.menuText}>
                <Text className={styles.menuTitle}>{item.title}</Text>
                <Text className={styles.menuDesc}>{item.desc}</Text>
              </View>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>

      <View className={styles.logoutSection}>
        <Button className={styles.logoutBtn} onClick={handleLogout}>
          退出登录
        </Button>
      </View>

      <View className={styles.version}>
        <Text className={styles.versionText}>FitHub教练端 v1.0.0</Text>
      </View>
    </ScrollView>
  );
};

export default MinePage;
