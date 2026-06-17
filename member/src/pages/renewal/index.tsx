import React, { useState, useEffect } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import { fetchMembershipPlans, renewMembership } from '@/services/member';
import type { MembershipPlan } from '@/types';
import { useUser } from '@/store/user';
import { getDaysRemaining } from '@/utils/date';
import styles from './index.module.scss';

const RenewalPage: React.FC = () => {
  const { user } = useUser();
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [isPaying, setIsPaying] = useState(false);

  const loadPlans = async () => {
    setIsLoading(true);
    try {
      const data = await fetchMembershipPlans();
      setPlans(data);
      if (data.length > 0) {
        setSelectedPlan(data[1].id);
      }
      console.log('[RenewalPage] Loaded plans:', data.length);
    } catch (error) {
      console.error('[RenewalPage] Load plans error:', error);
      Taro.showToast({ title: '加载失败', icon: 'none' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  useDidShow(() => {
    loadPlans();
  });

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handlePay = async () => {
    if (!selectedPlan) {
      Taro.showToast({ title: '请选择套餐', icon: 'none' });
      return;
    }

    setIsPaying(true);
    try {
      Taro.showLoading({ title: '支付中...' });
      await renewMembership(selectedPlan);
      Taro.hideLoading();
      Taro.showToast({ title: '续费成功', icon: 'success' });
      setTimeout(() => {
        Taro.navigateBack();
      }, 1500);
    } catch (error) {
      console.error('[RenewalPage] Pay error:', error);
      Taro.hideLoading();
      Taro.showToast({ title: '支付失败', icon: 'none' });
    } finally {
      setIsPaying(false);
    }
  };

  const daysRemaining = user?.memberProfile
    ? getDaysRemaining(user.memberProfile.membershipExpireDate)
    : 0;
  const selectedPlanData = plans.find(p => p.id === selectedPlan);

  return (
    <View className={styles.page}>
      {user?.memberProfile && (
        <View className={styles.currentCard}>
          <Text className={styles.currentLabel}>当前会员</Text>
          <Text className={styles.currentType}>{user.memberProfile.membershipType}</Text>
          <Text className={styles.currentExpire}>
            {daysRemaining > 0
              ? `还剩 ${daysRemaining} 天到期`
              : '已过期，请及时续费'}
          </Text>
        </View>
      )}

      <Text className={styles.sectionTitle}>选择续费套餐</Text>

      {isLoading ? (
        <View className={styles.loading}>加载中...</View>
      ) : (
        <View className={styles.planList}>
          {plans.map((plan, index) => (
            <View
              key={plan.id}
              className={classnames(styles.planCard, selectedPlan === plan.id && styles.selected)}
              onClick={() => handleSelectPlan(plan.id)}
            >
              {index === 1 && (
                <View className={styles.planTag}>推荐</View>
              )}
              <View className={styles.planHeader}>
                <Text className={styles.planName}>{plan.name}</Text>
              </View>
              <View className={styles.planPrice}>
                <Text className={styles.price}>
                  <Text className={styles.priceSymbol}>¥</Text>{plan.price}
                </Text>
                <Text className={styles.originalPrice}>¥{plan.originalPrice}</Text>
              </View>
              <View className={styles.planBenefits}>
                {plan.benefits.map((benefit, idx) => (
                  <View key={idx} className={styles.benefitItem}>
                    <Text className={styles.checkIcon}>✓</Text>
                    <Text>{benefit}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>
      )}

      <View className={styles.bottomBar}>
        <View className={styles.totalInfo}>
          <Text className={styles.totalLabel}>应付金额</Text>
          <Text className={styles.totalPrice}>
            ¥{selectedPlanData?.price || 0}
          </Text>
        </View>
        <Button
          className={classnames(styles.payButton, (!selectedPlan || isPaying) && styles.disabled)}
          onClick={handlePay}
          disabled={!selectedPlan || isPaying}
        >
          {isPaying ? '支付中...' : '立即支付'}
        </Button>
      </View>
    </View>
  );
};

export default RenewalPage;
