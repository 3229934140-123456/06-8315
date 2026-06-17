import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  readonly?: boolean;
  onChange?: (rating: number) => void;
  showText?: boolean;
}

const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  maxRating = 5,
  readonly = true,
  onChange,
  showText = false
}) => {
  const handleStarClick = (index: number) => {
    if (!readonly && onChange) {
      onChange(index + 1);
    }
  };

  return (
    <View className={styles.container}>
      {Array.from({ length: maxRating }).map((_, index) => (
        <Text
          key={index}
          className={classnames(
            styles.star,
            index < rating && styles.active,
            !readonly && styles.clickable
          )}
          onClick={() => handleStarClick(index)}
        >
          ★
        </Text>
      ))}
      {showText && <Text className={styles.ratingText}>{rating} 分</Text>}
    </View>
  );
};

export default RatingStars;
