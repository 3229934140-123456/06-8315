import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import classnames from 'classnames';
import { getDateRange, getShortDate, isToday, formatDate } from '@/utils/date';
import styles from './index.module.scss';

interface DatePickerProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  days?: number;
}

const DatePicker: React.FC<DatePickerProps> = ({ selectedDate, onDateChange, days = 7 }) => {
  const dates = getDateRange(days);

  return (
    <View className={styles.container}>
      <ScrollView
        className={styles.scrollContainer}
        scrollX
        enhanced
        showScrollbar={false}
      >
        {dates.map((dateStr) => {
          const { month, day, weekDay } = getShortDate(dateStr);
          const isSelected = dateStr === selectedDate;
          const isTodayDate = isToday(dateStr);

          return (
            <View
              key={dateStr}
              className={classnames(styles.dateItem, isSelected && styles.active)}
              onClick={() => onDateChange(dateStr)}
            >
              {isTodayDate && <View className={styles.todayTag}>今天</View>}
              <Text className={styles.monthText}>{month}月</Text>
              <Text className={styles.dateText}>{day}</Text>
              <Text className={styles.weekText}>周{weekDay}</Text>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default DatePicker;
