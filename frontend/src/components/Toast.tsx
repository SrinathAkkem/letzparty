import React, { useEffect } from 'react';
import { View, Text, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface ToastProps {
  message: string;
  visible: boolean;
  type?: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
  style?: ViewStyle;
}

const typeColors = {
  success: { bg: '#10b981', text: '#ffffff' },
  error: { bg: '#ef4444', text: '#ffffff' },
  info: { bg: '#3b82f6', text: '#ffffff' },
  warning: { bg: '#f59e0b', text: '#ffffff' },
};

export const Toast: React.FC<ToastProps> = ({
  message,
  visible,
  type = 'info',
  duration = 3000,
  style,
}) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  useEffect(() => {
    if (visible) {
      opacity.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.ease) });
      translateY.value = withTiming(0, { duration: 300, easing: Easing.out(Easing.ease) });

      const timer = setTimeout(() => {
        opacity.value = withTiming(0, { duration: 300 });
        translateY.value = withTiming(20, { duration: 300 });
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible, duration, opacity, translateY]);

  if (!visible && opacity.value === 0) return null;

  const colors = typeColors[type];

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          bottom: 20,
          left: 16,
          right: 16,
          backgroundColor: colors.bg,
          padding: 12,
          borderRadius: 8,
          zIndex: 1000,
        },
        animatedStyle,
        style,
      ]}
    >
      <Text
        style={{
          color: colors.text,
          fontSize: 14,
          fontWeight: '500',
        }}
      >
        {message}
      </Text>
    </Animated.View>
  );
};
