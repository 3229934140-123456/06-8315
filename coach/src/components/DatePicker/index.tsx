import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { getDateRange, formatDate, getWeekDay, isToday } from '../../utils/date';

interface DatePickerProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  days?: number;
}

const DatePicker: React.FC<DatePickerProps> = ({
  selectedDate,
  onDateChange,
  days = 7
}) => {
  const dates = getDateRange(days);

  const handleDateClick = (date: string) => {
    onDateChange(date);
  };

  return (
    <View className={styles.datePicker}>
      <ScrollView
        className={styles.scrollView}
        scrollX
        showScrollbar={false}
        enhanced
        enableFlex
      >
        <View className={styles.datesContainer}>
          {dates.map((date) => {
            const isSelected = date === selectedDate;
            const isTodayDate = isToday(date);
            return (
              <View
                key={date}
                className={`${styles.dateItem} ${isSelected ? styles.selected : ''}`}
                onClick={() => handleDateClick(date)}
              >
                <Text className={`${styles.weekDay} ${isSelected ? styles.selectedText : ''}`}>
                  {isTodayDate ? '今天' : getWeekDay(date)}
                </Text>
                <Text className={`${styles.date} ${isSelected ? styles.selectedText : ''} ${isTodayDate && !isSelected ? styles.today : ''}`}>
                  {formatDate(date, 'MM/DD')}
                </Text>
                {isSelected && <View className={styles.indicator} />}
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

export default DatePicker;
