import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import type { LessonPackage, UserLessonPackage } from '@/types';
import { getDaysRemaining } from '@/utils/date';
import styles from './index.module.scss';

interface LessonPackageCardProps {
  pkg?: LessonPackage;
  userPkg?: UserLessonPackage;
  showBuyButton?: boolean;
  onBuy?: (pkg: LessonPackage) => void;
}

const LessonPackageCard: React.FC<LessonPackageCardProps> = ({ pkg, userPkg, showBuyButton, onBuy }) => {
  const displayPkg = userPkg ? userPkg.package : pkg;
  if (!displayPkg) return null;

  const isUserPkg = !!userPkg;
  const remaining = userPkg?.remainingLessons || 0;
  const total = displayPkg.lessonsCount;
  const progress = isUserPkg ? ((total - remaining) / total) * 100 : 0;
  const daysRemaining = userPkg ? getDaysRemaining(userPkg.expireDate) : 0;
  const isLow = remaining < 5 && remaining > 0;
  const isExpiring = daysRemaining <= 7 && daysRemaining > 0;

  const handleBuy = () => {
    if (onBuy && pkg) {
      onBuy(pkg);
    } else {
      Taro.navigateTo({
        url: `/pages/buy-lesson/index?packageId=${displayPkg.id}`
      });
    }
  };

  return (
    <View className={classnames(styles.card, isUserPkg && styles.active)}>
      {isLow && (
        <View className={styles.ribbon}>课时不足</View>
      )}

      <View className={styles.header}>
        <Text className={styles.name}>{displayPkg.name}</Text>
        <View>
          <Text className={styles.lessonsCount}>
            {isUserPkg ? remaining : displayPkg.lessonsCount}
          </Text>
          <Text className={styles.lessonsLabel}>课时</Text>
        </View>
      </View>

      <Text className={styles.description}>{displayPkg.description}</Text>

      <View className={styles.priceSection}>
        <Text className={styles.price}>
          <Text className={styles.priceSymbol}>¥</Text>{displayPkg.price}
        </Text>
        <Text className={styles.originalPrice}>¥{displayPkg.originalPrice}</Text>
        <Text className={styles.validDays}>{displayPkg.validDays}天有效</Text>
      </View>

      {isUserPkg && (
        <View className={styles.progressSection}>
          <View className={styles.progressInfo}>
            <Text className={styles.remainingText}>已用 {total - remaining} / 共 {total} 课时</Text>
            <Text className={styles.remainingValue}>剩余 {remaining} 节</Text>
          </View>
          <View className={styles.progressBar}>
            <View className={styles.progressFill} style={{ width: `${progress}%` }} />
          </View>
          <View className={styles.expireInfo}>
            <Text className={styles.expireText}>
              有效期至 {userPkg.expireDate.split('T')[0]}
            </Text>
            <Text className={classnames(styles.statusTag, isExpiring ? styles.warning : styles.normal)}>
              {daysRemaining > 0 ? `剩余${daysRemaining}天` : '已过期'}
            </Text>
          </View>
        </View>
      )}

      {showBuyButton && !isUserPkg && (
        <Button className={styles.buyButton} onClick={handleBuy}>
          立即购买
        </Button>
      )}
    </View>
  );
};

export default LessonPackageCard;
