import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Button, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import LessonPackageCard from '@/components/LessonPackageCard';
import EmptyState from '@/components/EmptyState';
import { fetchUserLessonPackages, fetchLessonPackages } from '@/services/member';
import type { UserLessonPackage, LessonPackage } from '@/types';
import { getTotalRemainingLessons } from '@/data/lessons';
import styles from './index.module.scss';

const LessonsPage: React.FC = () => {
  const [userPackages, setUserPackages] = useState<UserLessonPackage[]>([]);
  const [availablePackages, setAvailablePackages] = useState<LessonPackage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [userPkgs, availablePkgs] = await Promise.all([
        fetchUserLessonPackages(),
        fetchLessonPackages()
      ]);
      setUserPackages(userPkgs);
      setAvailablePackages(availablePkgs);
      console.log('[LessonsPage] Loaded data:', userPkgs.length, availablePkgs.length);
    } catch (error) {
      console.error('[LessonsPage] Load data error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useDidShow(() => {
    loadData();
  });

  const handleBuyPackage = () => {
    Taro.navigateTo({
      url: '/pages/buy-lesson/index'
    });
  };

  const handleBuy = (pkg: LessonPackage) => {
    Taro.navigateTo({
      url: `/pages/buy-lesson/index?packageId=${pkg.id}`
    });
  };

  const handlePullDownRefresh = () => {
    loadData().finally(() => {
      Taro.stopPullDownRefresh();
    });
  };

  const totalRemaining = getTotalRemainingLessons();
  const isLow = totalRemaining < 5 && totalRemaining > 0;

  return (
    <ScrollView
      className={styles.page}
      scrollY
      refresherEnabled
      refresherTriggered={isLoading}
      onRefresherRefresh={handlePullDownRefresh}
    >
      <View className={styles.summaryCard}>
        <View className={styles.summaryInfo}>
          <Text className={styles.summaryLabel}>剩余课时</Text>
          <Text className={styles.summaryValue}>{totalRemaining}</Text>
          <Text className={styles.summarySub}>节私教课</Text>
          {isLow && (
            <View className={styles.warningBadge}>
              课时不足5节，请及时续课
            </View>
          )}
        </View>
        <Button className={styles.buyButton} onClick={handleBuyPackage}>
          购买课时
        </Button>
      </View>

      {userPackages.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>我的课时包</Text>
          </View>
          {userPackages.map((pkg) => (
            <LessonPackageCard key={pkg.id} userPkg={pkg} />
          ))}
        </View>
      )}

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>可购买套餐</Text>
        </View>
        {isLoading ? (
          <View className={styles.loading}>加载中...</View>
        ) : availablePackages.length > 0 ? (
          <View className={styles.packageList}>
            {availablePackages.map((pkg) => (
              <LessonPackageCard
                key={pkg.id}
                pkg={pkg}
                showBuyButton
                onBuy={handleBuy}
              />
            ))}
          </View>
        ) : (
          <EmptyState
            icon="📦"
            title="暂无套餐"
            description="暂时没有可购买的课时套餐"
          />
        )}
      </View>
    </ScrollView>
  );
};

export default LessonsPage;
