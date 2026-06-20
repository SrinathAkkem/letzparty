import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius } from '../constants/theme';

interface InputProps {
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  type?: 'text' | 'email' | 'phone' | 'password';
  error?: string;
  label?: string;
  editable?: boolean;
  maxLength?: number;
  style?: ViewStyle;
  containerStyle?: ViewStyle;
}

export const Input: React.FC<InputProps> = ({
  placeholder,
  value,
  onChangeText,
  type = 'text',
  error,
  label,
  editable = true,
  maxLength,
  style,
  containerStyle,
}) => {
  const [showPassword, setShowPassword] = useState(false);

  const getKeyboardType = () => {
    switch (type) {
      case 'email':
        return 'email-address';
      case 'phone':
        return 'phone-pad';
      case 'password':
        return 'default';
      default:
        return 'default';
    }
  };

  const isPassword = type === 'password';
  const secureTextEntry = isPassword && !showPassword;

  return (
    <View style={containerStyle}>
      {label && (
        <Text style={{ 
          fontSize: Typography.sizes.base, 
          fontWeight: '600', 
          marginBottom: 8, 
          color: Colors.textPrimary,
          fontFamily: Typography.fontFamilies.primary,
        }}>
          {label}
        </Text>
      )}
      <View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: error ? Colors.pink : Colors.borderLight,
            borderRadius: BorderRadius.md,
            paddingHorizontal: 12,
            backgroundColor: error ? Colors.white : Colors.backgroundSecondary,
          },
          style,
        ]}
      >
        <TextInput
          style={{
            flex: 1,
            paddingVertical: 12,
            fontSize: Typography.sizes.base,
            color: Colors.textPrimary,
            fontFamily: Typography.fontFamilies.primary,
          }}
          placeholder={placeholder}
          placeholderTextColor={Colors.textTertiary}
          value={value}
          onChangeText={onChangeText}
          keyboardType={getKeyboardType()}
          secureTextEntry={secureTextEntry}
          editable={editable}
          maxLength={maxLength}
        />
        {isPassword && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialCommunityIcons
              name={showPassword ? 'eye' : 'eye-off'}
              size={20}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text style={{ 
          fontSize: Typography.sizes.xs, 
          color: Colors.pink, 
          marginTop: 4,
          fontFamily: Typography.fontFamilies.primary,
        }}>
          {error}
        </Text>
      )}
    </View>
  );
};
