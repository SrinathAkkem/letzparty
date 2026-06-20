import React from 'react';
import { View, ViewStyle, Image, ImageSourcePropType } from 'react-native';
import { MaterialCommunityIcons, Feather, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';

export type IconLibrary = 'material' | 'feather' | 'fontawesome' | 'ionicons';
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';

interface IconProps {
  name: string;
  library?: IconLibrary;
  size?: IconSize;
  color?: string;
  style?: ViewStyle;
  onPress?: () => void;
}

const sizeMap = {
  xs: 12,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 40,
  xxl: 48,
};

export const Icon: React.FC<IconProps> = ({
  name,
  library = 'material',
  size = 'md',
  color = Colors.primary,
  style,
  onPress,
}) => {
  const iconSize = sizeMap[size];

  const renderIcon = () => {
    switch (library) {
      case 'feather':
        return <Feather name={name as any} size={iconSize} color={color} />;
      case 'fontawesome':
        return <FontAwesome5 name={name as any} size={iconSize} color={color} />;
      case 'ionicons':
        return <Ionicons name={name as any} size={iconSize} color={color} />;
      case 'material':
      default:
        return <MaterialCommunityIcons name={name as any} size={iconSize} color={color} />;
    }
  };

  return (
    <View style={[{ justifyContent: 'center', alignItems: 'center' }, style]} onTouchEnd={onPress}>
      {renderIcon()}
    </View>
  );
};

export const IconButton: React.FC<IconProps & { onPress: () => void }> = ({
  name,
  library = 'material',
  size = 'md',
  color = Colors.primary,
  style,
  onPress,
}) => {
  return (
    <View
      style={[
        {
          paddingHorizontal: 8,
          paddingVertical: 8,
          borderRadius: 8,
        },
        style,
      ]}
      onTouchEnd={onPress}
    >
      <Icon name={name} library={library} size={size} color={color} />
    </View>
  );
};
