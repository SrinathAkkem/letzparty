import React from 'react';
import { View, Image, ViewStyle, Text } from 'react-native';

interface AvatarProps {
  source?: { uri: string };
  size?: 'small' | 'medium' | 'large';
  initials?: string;
  style?: ViewStyle;
}

const sizeMap = {
  small: 32,
  medium: 48,
  large: 64,
};

export const Avatar: React.FC<AvatarProps> = ({
  source,
  size = 'medium',
  initials,
  style,
}) => {
  const diameter = sizeMap[size];
  const fontSize = diameter * 0.4;

  return (
    <View
      style={[
        {
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          backgroundColor: '#e0e7ff',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {source ? (
        <Image
          source={source}
          style={{
            width: '100%',
            height: '100%',
          }}
        />
      ) : initials ? (
        <Text
          style={{
            fontSize,
            fontWeight: '700',
            color: '#4f46e5',
          }}
        >
          {initials}
        </Text>
      ) : null}
    </View>
  );
};
