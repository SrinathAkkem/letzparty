import React, { ReactNode } from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface HeaderProps {
  title?: string;
  subtitle?: string;
  leftIcon?: string;
  rightIcon?: string;
  onLeftPress?: () => void;
  onRightPress?: () => void;
  style?: ViewStyle;
  children?: ReactNode;
  backButton?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  leftIcon,
  rightIcon,
  onLeftPress,
  onRightPress,
  style,
  children,
  backButton = true,
}) => {
  return (
    <LinearGradient
      colors={['#6366f1', '#4f46e5']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        {
          paddingTop: 12,
          paddingBottom: 16,
          paddingHorizontal: 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
        style,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
        {(leftIcon || backButton) && (
          <TouchableOpacity onPress={onLeftPress} style={{ marginRight: 12 }}>
            <MaterialCommunityIcons
              name={leftIcon || 'arrow-left'}
              size={24}
              color="#ffffff"
            />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          {title && (
            <Text
              style={{
                fontSize: 18,
                fontWeight: '700',
                color: '#ffffff',
              }}
            >
              {title}
            </Text>
          )}
          {subtitle && (
            <Text
              style={{
                fontSize: 12,
                color: '#e0e7ff',
                marginTop: 2,
              }}
            >
              {subtitle}
            </Text>
          )}
        </View>
      </View>

      {children || (
        (rightIcon || onRightPress) && (
          <TouchableOpacity onPress={onRightPress}>
            <MaterialCommunityIcons name={rightIcon || 'dots-vertical'} size={24} color="#ffffff" />
          </TouchableOpacity>
        )
      )}
    </LinearGradient>
  );
};
