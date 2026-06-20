import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface TabBarItem {
  name: string;
  label: string;
  icon: string;
  badge?: number;
}

interface TabBarProps {
  items: TabBarItem[];
  activeTab: string;
  onTabChange: (tabName: string) => void;
}

export const TabBar: React.FC<TabBarProps> = ({ items, activeTab, onTabChange }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        paddingBottom: 8,
      }}
    >
      {items.map((item) => {
        const isActive = activeTab === item.name;
        return (
          <TouchableOpacity
            key={item.name}
            onPress={() => onTabChange(item.name)}
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 8,
            }}
          >
            <View style={{ position: 'relative' }}>
              <MaterialCommunityIcons
                name={item.icon}
                size={24}
                color={isActive ? '#4f46e5' : '#9ca3af'}
              />
              {item.badge && item.badge > 0 && (
                <View
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -4,
                    backgroundColor: '#ef4444',
                    borderRadius: 10,
                    width: 20,
                    height: 20,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: '#ffffff',
                      fontSize: 10,
                      fontWeight: '700',
                    }}
                  >
                    {item.badge > 9 ? '9+' : item.badge}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                fontSize: 10,
                marginTop: 4,
                color: isActive ? '#4f46e5' : '#9ca3af',
                fontWeight: isActive ? '600' : '400',
              }}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
