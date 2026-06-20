import React from 'react';
import { View, Text, ViewStyle, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients, Shadows, BorderRadius, Typography } from '../constants/theme';

interface CardProps {
  variant?: 'default' | 'notification' | 'user' | 'call' | 'featured';
  title?: string;
  subtitle?: string;
  description?: string;
  image?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export const Card: React.FC<CardProps> = ({
  variant = 'default',
  title,
  subtitle,
  description,
  image,
  children,
  style,
}) => {
  const getBackgroundGradient = (): [string, string, ...string[]] => {
    switch (variant) {
      case 'notification':
        return [Colors.backgroundTertiary, Colors.pampas] as [string, string];
      case 'user':
        return [Colors.backgroundSecondary, Colors.seashellPeach] as [string, string];
      case 'call':
        return [Colors.backgroundSecondary, Colors.white] as [string, string];
      case 'featured':
        return [Colors.orange, Colors.blazeOrange] as [string, string];
      default:
        return [Colors.white, Colors.backgroundSecondary] as [string, string];
    }
  };

  const isFeatured = variant === 'featured';
  const titleColor = isFeatured ? Colors.white : Colors.textPrimary;
  const subtitleColor = isFeatured ? Colors.white : Colors.textSecondary;

  return (
    <LinearGradient
      colors={getBackgroundGradient()}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        {
          borderRadius: BorderRadius.lg,
          padding: 16,
          marginBottom: 12,
          shadowColor: Colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 3,
        },
        style,
      ]}
    >
      {image && (
        <Image
          source={{ uri: image }}
          style={{
            width: '100%',
            height: 200,
            borderRadius: BorderRadius.md,
            marginBottom: 12,
          }}
        />
      )}
      {title && (
        <Text
          style={{
            fontSize: Typography.sizes.lg,
            fontWeight: '700',
            color: titleColor,
            marginBottom: 4,
            fontFamily: Typography.fontFamilies.secondary,
          }}
        >
          {title}
        </Text>
      )}
      {subtitle && (
        <Text
          style={{
            fontSize: Typography.sizes.base,
            color: subtitleColor,
            marginBottom: 8,
            fontFamily: Typography.fontFamilies.primary,
          }}
        >
          {subtitle}
        </Text>
      )}
      {description && (
        <Text
          style={{
            fontSize: Typography.sizes.sm,
            color: subtitleColor,
            marginBottom: 8,
            fontFamily: Typography.fontFamilies.primary,
            opacity: 0.8,
          }}
        >
          {description}
        </Text>
      )}
      {children}
    </LinearGradient>
  );
};
