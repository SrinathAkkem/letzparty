import React from 'react';
import { TouchableOpacity, Text, ViewStyle, TextStyle, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Shadows, Typography, BorderRadius } from '../constants/theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outlined' | 'danger' | 'success';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const variantStyles: Record<string, any> = {
  primary: {
    bg: [Colors.primary, Colors.blazeOrange] as const,
    text: Colors.white,
  },
  secondary: {
    bg: [Colors.secondary, Colors.persianBlue] as const,
    text: Colors.white,
  },
  outlined: {
    bg: [Colors.white, Colors.backgroundSecondary] as const,
    text: Colors.textPrimary,
    border: Colors.borderDefault,
  },
  danger: {
    bg: [Colors.pink, Colors.grenadier] as const,
    text: Colors.white,
  },
  success: {
    bg: [Colors.emerald, Colors.seaGreen] as const,
    text: Colors.white,
  },
};

const sizeStyles = {
  small: {
    padding: 8,
    fontSize: Typography.sizes.sm,
    fontWeight: '600',
  },
  medium: {
    padding: 12,
    fontSize: Typography.sizes.base,
    fontWeight: '700',
  },
  large: {
    padding: 16,
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
  },
};

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const variantStyle = variantStyles[variant];
  const sizeStyle = sizeStyles[size];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[{ opacity: disabled ? 0.6 : 1 }, style]}
    >
      <LinearGradient
        colors={variantStyle.bg}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingVertical: sizeStyle.padding,
          paddingHorizontal: sizeStyle.padding * 1.5,
          borderRadius: BorderRadius.md,
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 44,
          borderWidth: variant === 'outlined' ? 1 : 0,
          borderColor: variantStyle.border || 'transparent',
          shadowColor: Colors.black,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 3,
        }}
      >
        {loading ? (
          <ActivityIndicator color={variantStyle.text} />
        ) : (
          <Text
            style={[
              {
                color: variantStyle.text,
                fontSize: sizeStyle.fontSize,
                fontWeight: sizeStyle.fontWeight as any,
                fontFamily: Typography.fontFamilies.secondary,
              },
              textStyle,
            ]}
          >
            {label}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};
