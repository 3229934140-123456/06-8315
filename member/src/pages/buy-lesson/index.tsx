import React, { useState, useEffect } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useRouter, useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { fetchLessonPackages, purchaseLessonPackage } from '@/services/member';
import type { LessonPackage } from '@/types';
import styles from './index.module.scss';

const BuyLessonPage: React.FC = () => {
  const router = useRouter();
  const packageId = router.params.packageId;
  const [packages, setPackages] = useState<LessonPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isBuying, setIsBuying] = useState(false);

  const loadPackages = async () => {
    setIsLoading(true);
    try {
      const data = await fetchLessonPackages();
      setPackages(data);
      if (packageId) {
        setSelectedPackage(packageId);
      } else if (data.length > 0) {
        setSelectedPackage(data[1].id);
      }
      console.log('[BuyLessonPage] Loaded packages:', data.length);
    } catch (error) {
      console.error('[BuyLessonPage] Load packages error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, [packageId]);

  useDidShow(() => {
    loadPackages();
  });

  const handleSelectPackage = (pkgId: string) => {
    setSelectedPackage(pkgId);
  };

  const handleBuy = async () => {
    if (!selectedPackage) {
      Taro.showToast({ title: '请选择套餐', icon: 'none' });
      return;
    }

    setIsBuying(true);
    try {
      Taro.showLoading({ title: '购买中...' });
      await purchaseLessonPackage(selectedPackage);
      Taro.hideLoading();
      Taro.showToast({ title: '购买成功', icon: 'success' });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1500);
    } catch (error) {
      console.error('[BuyLessonPage] Buy error:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '购买失败', icon: 'none' });
    } finally {
      setIsBuying(false);
    }
  };

  const selectedPkg = packages.find(p => p.id === selectedPackage);
  const saving = selectedPkg ? selectedPkg.originalPrice - selectedPkg.price : 0;

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>私教课时包</Text>
        <Text className={styles.headerSub}>一对一专业指导，定制您的健身计划</Text>
      </View>

      <Text className={styles.sectionTitle}>选择课时包</Text>

      {isLoading ? (
        <View className={styles.loading}>加载中...</View>
      ) : (
        <View className={styles.packageList}>
          {packages.map((pkg) => (
            <View
              key={pkg.id}
              className={classnames(styles.packageCard, selectedPackage === pkg.id && styles.selected)}
              onClick={() => handleSelectPackage(pkg.id)}
            >
              <View className={styles.packageHeader}>
                <Text className={styles.packageName}>{pkg.name}</Text>
                <View>
                  <Text className={styles.packageLessons}>{pkg.lessonsCount}</Text>
                  <Text className={styles.lessonsLabel}>课时</Text>
                </View>
              </View>
              <Text className={styles.packageDesc}>{pkg.description}</Text>
              <View className={styles.packagePrice}>
                <Text className={styles.price}>
                  <Text className={styles.priceSymbol}>¥</Text>{pkg.price}
                </Text>
                <Text className={styles.originalPrice}>¥{pkg.originalPrice}</Text>
              </View>
              <View className={styles.packageValid}>
                <Text className={styles.validText}>有效期：{pkg.validDays}天</Text>
                <Text className={styles.savingText}>立省¥{pkg.originalPrice - pkg.price}</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      <View className={styles.bottomBar}>
        <View className={styles.totalInfo}>
          <Text className={styles.totalLabel}>应付金额</Text>
          <Text className={styles.totalPrice}>
            ¥{selectedPkg?.price || 0}
          </Text>
        </View>
        <Button
          className={classnames(styles.buyButton, (!selectedPackage || isBuying) && styles.disabled)}
          onClick={handleBuy}
          disabled={!selectedPackage || isBuying}
        >
          {isBuying ? '购买中...' : '立即购买'}
        </Button>
      </View>
    </View>
  );
};

export default BuyLessonPage;
