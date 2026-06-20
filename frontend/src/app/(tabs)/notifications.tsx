import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';

interface NotificationCardProps {
  type: 'priority' | 'unread' | 'read';
  avatar: string;
  title: string;
  timestamp: string;
  description?: string;
  actions?: Array<{ label: string; onPress: () => void; variant: 'accept' | 'decline' | 'watch' }>;
  onPress?: () => void;
}

const NotificationCard: React.FC<NotificationCardProps> = ({
  type,
  avatar,
  title,
  timestamp,
  description,
  actions,
  onPress,
}) => {
  const cardStyle = [
    styles.notifCard,
    type === 'priority' && styles.notifCardPriority,
    type === 'unread' && styles.notifCardUnread,
  ];

  return (
    <Pressable style={cardStyle} onPress={onPress}>
      <View style={styles.notifHeader}>
        <View style={styles.notifAvatar}>
          <Text style={styles.notifAvatarText}>{avatar}</Text>
        </View>
        <View style={styles.notifInfo}>
          <Text style={styles.notifTitle} numberOfLines={1}>
            {title}
          </Text>
          <Text style={styles.notifTimestamp}>{timestamp}</Text>
        </View>
        {type === 'unread' && <View style={styles.unreadDot} />}
      </View>
      {description && <Text style={styles.notifDescription}>{description}</Text>}
      {actions && actions.length > 0 && (
        <View style={styles.notifActions}>
          {actions.map((action, index) => (
            <Pressable
              key={index}
              style={[
                styles.notifBtn,
                action.variant === 'accept' && styles.notifBtnAccept,
                action.variant === 'decline' && styles.notifBtnDecline,
                action.variant === 'watch' && styles.notifBtnWatch,
              ]}
              onPress={action.onPress}
            >
              <Text
                style={[
                  styles.notifBtnText,
                  action.variant === 'accept' && styles.notifBtnTextAccept,
                  action.variant === 'decline' && styles.notifBtnTextDecline,
                  action.variant === 'watch' && styles.notifBtnTextWatch,
                ]}
              >
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </Pressable>
  );
};

interface SectionHeaderProps {
  title: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

export default function NotificationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // Fetch notifications from API
  const { data: notifications = [], isLoading, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const response = await api.notifications.list();
      return response.data;
    },
  });

  // Mark notification as read mutation
  const markReadMutation = useMutation({
    mutationFn: (notificationIds: string[]) => api.notifications.markRead(notificationIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read mutation
  const markAllReadMutation = useMutation({
    mutationFn: () => api.notifications.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      Alert.alert('Success', 'All notifications have been marked as read');
    },
  });

  // Group notifications by time sections
  const getTimeSection = (createdAt: string) => {
    const now = new Date();
    const notifDate = new Date(createdAt);
    const diffHours = (now.getTime() - notifDate.getTime()) / (1000 * 60 * 60);
    
    if (diffHours < 1) return 'Priority';
    if (diffHours < 24) return 'Earlier Today';
    return 'Earlier';
  };

  const groupedNotifications = notifications.reduce((acc: any, notif: any) => {
    const section = getTimeSection(notif.created_at);
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(notif);
    return acc;
  }, {});

  const handleMarkAllRead = () => {
    markAllReadMutation.mutate();
  };

  const handleAcceptInvite = (partyId: string, notificationId: string) => {
    // Mark notification as read
    markReadMutation.mutate([notificationId]);
    // Navigate to party
    router.push(`/call/${partyId}`);
  };

  const handleDeclineInvite = (notificationId: string) => {
    markReadMutation.mutate([notificationId]);
    Alert.alert('Declined', 'You have declined the party invitation');
  };

  const handleWatchNow = (partyId: string, notificationId: string) => {
    markReadMutation.mutate([notificationId]);
    router.push(`/call/live/${partyId}`);
  };

  const handleNotificationPress = (notification: any) => {
    if (!notification.is_read) {
      markReadMutation.mutate([notification.id]);
    }
    
    if (notification.call_id) {
      router.push(`/call/${notification.call_id}`);
    }
  };

  const getAvatar = (notification: any) => {
    if (notification.sender_username) {
      return notification.sender_username.substring(0, 2).toUpperCase();
    }
    return 'LP';
  };

  const getTimestamp = (createdAt: string) => {
    const now = new Date();
    const notifDate = new Date(createdAt);
    const diffMinutes = Math.floor((now.getTime() - notifDate.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes} min ago`;
    
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    return `${diffDays} days ago`;
  };

  const getNotificationActions = (notification: any) => {
    if (notification.type === 'party_invite' || notification.is_priority) {
      return [
        { 
          label: 'Accept', 
          variant: 'accept' as const, 
          onPress: () => handleAcceptInvite(notification.call_id, notification.id) 
        },
        { 
          label: 'Decline', 
          variant: 'decline' as const, 
          onPress: () => handleDeclineInvite(notification.id) 
        },
      ];
    }
    
    if (notification.type === 'party_live' && notification.call_id) {
      return [
        { 
          label: 'Watch Now', 
          variant: 'watch' as const, 
          onPress: () => handleWatchNow(notification.call_id, notification.id) 
        }
      ];
    }
    
    return undefined;
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text>Loading notifications...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Decorative Background */}
      <View style={styles.decorativeBackground} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color={Colors.text} />
          </Pressable>
          <Text style={styles.topBarTitle}>Notifications</Text>
        </View>
        <Pressable onPress={handleMarkAllRead}>
          <Text style={styles.markAllRead}>Mark all read</Text>
        </Pressable>
      </View>

      {/* Scrollable Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {Object.entries(groupedNotifications).map(([section, notifs]: [string, any]) => (
          <View key={section}>
            <SectionHeader title={section} />
            {notifs.map((notif: any) => (
              <NotificationCard
                key={notif.id}
                type={notif.is_priority ? 'priority' : notif.is_read ? 'read' : 'unread'}
                avatar={getAvatar(notif)}
                title={notif.title}
                timestamp={getTimestamp(notif.created_at)}
                description={notif.description}
                actions={getNotificationActions(notif)}
                onPress={() => handleNotificationPress(notif)}
              />
            ))}
          </View>
        ))}
        
        {notifications.length === 0 && (
          <View style={{ alignItems: 'center', marginTop: 50 }}>
            <Ionicons name="notifications-outline" size={64} color={Colors.textSecondary} />
            <Text style={{ marginTop: 16, fontSize: 16, color: Colors.textSecondary }}>
              No notifications yet
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navBar}>
          <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)')}>
            <Ionicons name="home-outline" size={24} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Home</Text>
          </Pressable>
          <Pressable style={styles.navItem} onPress={() => Alert.alert('Memories', 'This feature is coming soon')}>
            <Ionicons name="images-outline" size={24} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>memories</Text>
          </Pressable>
          <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)/profile')}>
            <Ionicons name="person-outline" size={24} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Profile</Text>
          </Pressable>
        </View>
        <Pressable style={styles.createBtn} onPress={() => router.push('/call/create')}>
          <Ionicons name="add" size={28} color={Colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  decorativeBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    opacity: 0.5,
  },
  topBar: {
    paddingTop: 50,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.background,
    borderWidth: 0.8,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.text,
  },
  markAllRead: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
  },
  sectionHeader: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  notifCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 15,
    marginBottom: Spacing.sm,
    borderWidth: 0.8,
    borderColor: Colors.border,
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  notifCardPriority: {
    backgroundColor: '#fff3ee',
    borderColor: 'rgba(255, 92, 0, 0.2)',
  },
  notifCardUnread: {
    backgroundColor: Colors.white,
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  notifAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notifAvatarText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  notifInfo: {
    flex: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  notifTimestamp: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  notifDescription: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#7a7a7a',
    lineHeight: 19.5,
    marginBottom: Spacing.sm,
  },
  notifActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  notifBtn: {
    paddingVertical: 10,
    paddingHorizontal: Spacing.md,
    borderRadius: 10,
    borderWidth: 0.8,
  },
  notifBtnAccept: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  notifBtnDecline: {
    backgroundColor: Colors.white,
    borderColor: Colors.border,
  },
  notifBtnWatch: {
    backgroundColor: '#fff3ee',
    borderColor: '#ffd4bb',
  },
  notifBtnText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
  },
  notifBtnTextAccept: {
    color: Colors.white,
  },
  notifBtnTextDecline: {
    color: Colors.text,
  },
  notifBtnTextWatch: {
    color: Colors.primary,
  },
  bottomNav: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  navBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    borderRadius: 3000,
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navLabel: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  createBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
});
