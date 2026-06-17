import React, { useState, useEffect } from 'react';
import { View, Text, Button, Input, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { AttendanceRecord, Schedule } from '../../types';
import { scheduleService } from '../../services/schedule';
import { memberService } from '../../services/member';
import EmptyState from '../../components/EmptyState';
import { useUser } from '../../store/user';
import { formatDateTime } from '../../utils/date';

const ScanPage: React.FC = () => {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState<'scan' | 'manual' | 'records'>('scan');
  const [phone, setPhone] = useState('');
  const [todayRecords, setTodayRecords] = useState<AttendanceRecord[]>([]);
  const [todaySchedules, setTodaySchedules] = useState<Schedule[]>([]);
  const [todayStats, setTodayStats] = useState({ checkedIn: 0, total: 0 });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const schedules = await scheduleService.getMySchedules(today);
      setTodaySchedules(schedules);

      let checkedIn = 0;
      let total = 0;
      schedules.forEach(s => {
        total += s.bookedCount;
        if (s.attendees) {
          checkedIn += s.attendees.filter(a => a.status === 'checked_in').length;
        }
      });
      setTodayStats({ checkedIn, total });
    } catch (error) {
      Taro.showToast({ title: '加载失败', icon: 'none' });
    }
  };

  const handleScan = () => {
    Taro.scanCode({
      onlyFromCamera: false,
      success: async (res) => {
        const code = res.result;
        if (code.startsWith('fithub:checkin:')) {
          const parts = code.split(':');
          const scheduleId = parts[2];
          Taro.showLoading({ title: '核销中...' });
          try {
            await scheduleService.markAttendance(scheduleId, 'booking-mock', 'qr');
            Taro.hideLoading();
            Taro.showToast({ title: '核销成功', icon: 'success' });
            fetchData();
          } catch (error) {
            Taro.hideLoading();
            Taro.showToast({ title: '核销失败', icon: 'none' });
          }
        } else {
          Taro.showToast({ title: '无效的签到码', icon: 'none' });
        }
      },
      fail: () => {
        Taro.showToast({ title: '扫码取消', icon: 'none' });
      }
    });
  };

  const handleManualCheckIn = async () => {
    if (!phone.trim()) {
      Taro.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }

    Taro.showLoading({ title: '查找会员...' });
    try {
      const members = await memberService.searchMembers(phone);
      Taro.hideLoading();

      if (members.length === 0) {
        Taro.showToast({ title: '未找到该会员', icon: 'none' });
        return;
      }

      const schedules = todaySchedules.filter(s => s.status === 'in_progress' || s.status === 'scheduled');
      if (schedules.length === 0) {
        Taro.showToast({ title: '当前没有可核销的课程', icon: 'none' });
        return;
      }

      const scheduleNames = schedules.map(s => `${s.course?.name} ${s.startTime}`);
      Taro.showActionSheet({
        itemList: scheduleNames,
        success: async (res) => {
          const schedule = schedules[res.tapIndex];
          const attendee = schedule.attendees?.find(a => a.member.phone === phone);

          if (!attendee) {
            Taro.showToast({ title: '该会员未预约此课程', icon: 'none' });
            return;
          }

          if (attendee.status === 'checked_in') {
            Taro.showToast({ title: '该会员已签到', icon: 'none' });
            return;
          }

          Taro.showLoading({ title: '核销中...' });
          try {
            await scheduleService.updateAttendeeStatus(attendee.id, 'checked_in');
            Taro.hideLoading();
            Taro.showToast({ title: '核销成功', icon: 'success' });
            setPhone('');
            fetchData();
          } catch (error) {
            Taro.hideLoading();
            Taro.showToast({ title: '核销失败', icon: 'none' });
          }
        }
      });
    } catch (error) {
      Taro.hideLoading();
      Taro.showToast({ title: '查找失败', icon: 'none' });
    }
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
        <Text className={styles.title}>扫码核销</Text>
        <Text className={styles.subtitle}>快速完成会员出勤核销</Text>
      </View>

      <View className={styles.statsCard}>
        <View className={styles.statsItem}>
          <Text className={styles.statsValue}>{todayStats.checkedIn}</Text>
          <Text className={styles.statsLabel}>今日已签到</Text>
        </View>
        <View className={styles.statsDivider} />
        <View className={styles.statsItem}>
          <Text className={styles.statsValue}>{todayStats.total}</Text>
          <Text className={styles.statsLabel}>今日预约总数</Text>
        </View>
        <View className={styles.statsDivider} />
        <View className={styles.statsItem}>
          <Text className={styles.statsValue}>{todayStats.total > 0 ? ((todayStats.checkedIn / todayStats.total) * 100).toFixed(0) : 0}%</Text>
          <Text className={styles.statsLabel}>签到率</Text>
        </View>
      </View>

      <View className={styles.tabs}>
        <Text
          className={`${styles.tab} ${activeTab === 'scan' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('scan')}
        >
          扫码核销
        </Text>
        <Text
          className={`${styles.tab} ${activeTab === 'manual' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('manual')}
        >
          手动核销
        </Text>
        <Text
          className={`${styles.tab} ${activeTab === 'records' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('records')}
        >
          今日课程
        </Text>
      </View>

      <ScrollView className={styles.content} scrollY>
        {activeTab === 'scan' && (
          <View className={styles.scanContent}>
            <View className={styles.scanArea}>
              <Text className={styles.scanIcon}>📷</Text>
              <Text className={styles.scanTitle}>扫描会员签到码</Text>
              <Text className={styles.scanDesc}>将二维码放入框内即可自动识别</Text>
            </View>
            <Button className={styles.scanBtn} onClick={handleScan}>
              开始扫码
            </Button>
          </View>
        )}

        {activeTab === 'manual' && (
          <View className={styles.manualContent}>
            <View className={styles.inputGroup}>
              <Text className={styles.inputLabel}>会员手机号</Text>
              <Input
                className={styles.input}
                type="number"
                placeholder="请输入会员手机号"
                value={phone}
                onInput={(e) => setPhone(e.detail.value)}
                maxlength={11}
              />
            </View>
            <Button className={styles.submitBtn} onClick={handleManualCheckIn}>
              确认核销
            </Button>
            <View className={styles.tip}>
              <Text className={styles.tipText}>💡 提示：请让会员出示预约凭证或告知手机号</Text>
            </View>
          </View>
        )}

        {activeTab === 'records' && (
          <View className={styles.recordsContent}>
            {todaySchedules.length === 0 ? (
              <EmptyState
                icon="📋"
                title="今日无课程"
                description="今天没有排课，好好休息吧~"
              />
            ) : (
              todaySchedules.map((schedule) => (
                <View key={schedule.id} className={styles.scheduleItem}>
                  <View className={styles.scheduleHeader}>
                    <Text className={styles.scheduleName}>{schedule.course?.name}</Text>
                    <Text className={styles.scheduleTime}>{schedule.startTime} - {schedule.endTime}</Text>
                  </View>
                  <View className={styles.scheduleInfo}>
                    <Text className={styles.scheduleLocation}>📍 {schedule.location}</Text>
                    <Text className={styles.scheduleCount}>
                      ✅ {schedule.attendees?.filter(a => a.status === 'checked_in').length || 0} / {schedule.bookedCount}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default ScanPage;
