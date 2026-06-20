import React from 'react';
import { View, Text, ActivityIndicator, ViewStyle } from 'react-native';

interface LoaderProps {
  loading: boolean;
  size?: 'small' | 'large';
  message?: string;
  style?: ViewStyle;
}

export const Loader: React.FC<LoaderProps> = ({
  loading,
  size = 'large',
  message = 'Loading...',
  style,
}) => {
  if (!loading) return null;

  return (
    <View
      style={[
        {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: 'rgba(0, 0, 0, 0.3)',
        },
        style,
      ]}
    >
      <View
        style={{
          backgroundColor: '#ffffff',
          borderRadius: 12,
          padding: 24,
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size={size} color="#4f46e5" />
        {message && (
          <Text
            style={{
              marginTop: 12,
              fontSize: 14,
              color: '#6b7280',
            }}
          >
            {message}
          </Text>
        )}
      </View>
    </View>
  );
};
