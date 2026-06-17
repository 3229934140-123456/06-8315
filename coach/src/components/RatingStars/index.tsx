import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface RatingStarsProps {
  rating: number;
  size?: number;
  showText?: boolean;
}

const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  size = 32,
  showText = false
}) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    let starType = 'empty';
    if (i < fullStars) {
      starType = 'full';
    } else if (i === fullStars && hasHalfStar) {
      starType = 'half';
    }
    stars.push(
      <Text
        key={i}
        className={`${styles.star} ${styles[starType]}`}
        style={{ fontSize: `${size}px` }}
      >
        ★
      </Text>
    );
  }

  return (
    <View className={styles.ratingStars}>
      <View className={styles.stars}>
        {stars}
      </View>
      {showText && (
        <Text className={styles.ratingText}>{rating.toFixed(1)}</Text>
      )}
    </View>
  );
};

export default RatingStars;
