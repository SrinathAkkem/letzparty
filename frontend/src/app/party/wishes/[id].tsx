import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/auth';
import { LinearGradient } from 'expo-linear-gradient';

interface Wish {
  id: string;
  sender_id: string;
  sender_username: string;
  sender_display_name?: string;
  sender_profile_image_url?: string;
  message: string;
  emoji?: string;
  created_at: string;
}

export default function WishesBoardScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [wishMessage, setWishMessage] = useState('');
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false })
  );

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch party details
  const { data: party } = useQuery({
    queryKey: ['party', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.parties.get(id);
      return response.data;
    },
    enabled: !!id,
  });

  // Fetch wishes
  const { data: wishes = [], isLoading: wishesLoading } = useQuery({
    queryKey: ['wishes', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.wishes.get(id);
      return response.data;
    },
    enabled: !!id,
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Send wish mutation
  const sendWishMutation = useMutation({
    mutationFn: async (message: string) => {
      if (!id) throw new Error('Party ID required');
      const response = await api.wishes.send(id, message);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['wishes', id]);
      setWishMessage('');
    },
  });

  const handleSendWish = () => {
    if (!wishMessage.trim()) return;
    sendWishMutation.mutate(wishMessage.trim());
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 1);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    const displayMinutes = minutes.toString().padStart(2, '0');
    return `${displayHours}:${displayMinutes} ${ampm}`;
  };

  // Determine if wish should be highlighted (most recent from non-current user)
  const getWishCardStyle = (wish: Wish, index: number) => {
    // Highlight the most recent wish from someone else
    if (index === 0 && wish.sender_id !== user?.id) {
      return styles.wishCardHighlight;
    }
    // Alternate background colors for variety
    const colorIndex = index % 4;
    switch (colorIndex) {
      case 0: return styles.wishCardBg1;
      case 1: return styles.wishCardBg2;
      case 2: return styles.wishCardBg3;
      default: return styles.wishCardBg4;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <StatusBar style="dark" />
      
      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>{currentTime}</Text>
        <View style={styles.statusIcons}>
          <Ionicons name="wifi" size={12} color={Colors.dark} />
          <Ionicons name="battery-full" size={16} color={Colors.dark} />
        </View>
      </View>

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={16} color={Colors.dark} />
          </Pressable>
          <View style={styles.topBarInfo}>
            <Text style={styles.topBarTitle}>{party?.title || 'Wishes'}</Text>
            <Text style={styles.topBarSubtitle}>{wishes.length} wishes</Text>
          </View>
        </View>
        <Pressable style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#AAAAAA" />
        </Pressable>
      </View>

      {/* Wishes Scroll Area with Gradient Background */}
      <LinearGradient
        colors={['#ffd9c3', '#ffeade']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.wishesScrollArea}
      >
        {/* Decorative sparkles and stars */}
        <View style={styles.decorativeLayer}>
          <View style={[styles.sparkle, { top: 20, left: 40, opacity: 0.5 }]} />
          <View style={[styles.sparkle, { top: 80, right: 60, opacity: 0.4 }]} />
          <View style={[styles.sparkle, { top: 150, left: 80, opacity: 0.6 }]} />
          <View style={[styles.sparkle, { top: 220, right: 40, opacity: 0.5 }]} />
          <View style={[styles.sparkle, { top: 300, left: 50, opacity: 0.4 }]} />
          
          <View style={[styles.star, { top: 50, right: 80 }]} />
          <View style={[styles.star, { top: 120, left: 60 }]} />
          <View style={[styles.star, { top: 200, right: 100 }]} />
          <View style={[styles.star, { top: 280, left: 90 }]} />
        </View>

        <ScrollView
          style={styles.wishesScroll}
          contentContainerStyle={styles.wishesScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {wishes.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✨</Text>
              <Text style={styles.emptyTitle}>No wishes yet</Text>
              <Text style={styles.emptySubtitle}>Be the first to send a wish!</Text>
            </View>
          ) : (
            wishes.map((wish: Wish, index: number) => (
              <View
                key={wish.id}
                style={[
                  styles.wishCard,
                  getWishCardStyle(wish, index),
                ]}
              >
                <View style={styles.wishCardHeader}>
                  <View style={styles.wishAvatar}>
                    {wish.sender_profile_image_url ? (
                      <Text style={styles.wishAvatarText}>👤</Text>
                    ) : (
                      <Text style={styles.wishAvatarText}>
                        {getInitials(wish.sender_display_name || wish.sender_username)}
                      </Text>
                    )}
                  </View>
                  <View style={styles.wishCardHeaderText}>
                    <Text style={styles.wishSenderName}>
                      {wish.sender_display_name || wish.sender_username}
                    </Text>
                    <Text style={styles.wishTimestamp}>
                      {formatTime(wish.created_at)}
                    </Text>
                  </View>
                  {wish.emoji && (
                    <Text style={styles.wishEmoji}>{wish.emoji}</Text>
                  )}
                </View>
                <Text style={styles.wishMessage}>{wish.message}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </LinearGradient>

      {/* Wish Input Bar */}
      <View style={styles.wishInputBar}>
        <View style={styles.inputWish}>
          <TextInput
            style={styles.inputWishField}
            placeholder="Send your wishes..."
            placeholderTextColor="#757575"
            value={wishMessage}
            onChangeText={setWishMessage}
            multiline={false}
            maxLength={500}
          />
        </View>
        <Pressable
          style={[
            styles.wishSendButton,
            (!wishMessage.trim() || sendWishMutation.isLoading) && styles.wishSendButtonDisabled,
          ]}
          onPress={handleSendWish}
          disabled={!wishMessage.trim() || sendWishMutation.isLoading}
        >
          <Ionicons name="send" size={18} color={Colors.white} />
        </Pressable>
      </View>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navBar}>
          <Pressable
            style={styles.navItem}
            onPress={() => router.push(`/party/chat/${id}` as any)}
          >
            <Ionicons name="chatbubbles-outline" size={24} color="#AAAAAA" />
            <Text style={styles.navLabel}>Chat</Text>
          </Pressable>

          <Pressable style={[styles.navItem, styles.navItemActive]}>
            <Ionicons name="sparkles" size={24} color={Colors.primary} />
            <Text style={[styles.navLabel, styles.navLabelActive]}>Wishes</Text>
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => router.push('/(tabs)/ai-filters' as any)}
          >
            <Ionicons name="color-filter-outline" size={24} color="#AAAAAA" />
            <Text style={styles.navLabel}>Filters</Text>
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => router.push('/(tabs)/music' as any)}
          >
            <Ionicons name="musical-notes-outline" size={24} color="#AAAAAA" />
            <Text style={styles.navLabel}>Music</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.createButton}
          onPress={() => router.push('/call/create' as any)}
        >
          <View style={styles.createIcon}>
            <Ionicons name="add" size={24} color={Colors.white} />
          </View>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  statusBar: {
    height: 44,
    backgroundColor: Colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  statusTime: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.dark,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  topBar: {
    backgroundColor: Colors.white,
    borderBottomWidth: 0.8,
    borderBottomColor: '#EEEEEE',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  backButton: {
    width: 38,
    height: 38,
    backgroundColor: '#F7F7F7',
    borderRadius: 10,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarInfo: {
    flex: 1,
  },
  topBarTitle: {
    fontSize: 16,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.dark,
  },
  topBarSubtitle: {
    fontSize: 12,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  moreButton: {
    padding: Spacing.xs,
  },
  wishesScrollArea: {
    flex: 1,
    position: 'relative',
  },
  decorativeLayer: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  sparkle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFB450',
  },
  star: {
    position: 'absolute',
    width: 20,
    height: 20,
    backgroundColor: '#FFB184',
    transform: [{ rotate: '45deg' }],
  },
  wishesScroll: {
    flex: 1,
  },
  wishesScrollContent: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.dark,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
  },
  wishCard: {
    borderRadius: 16,
    padding: Spacing.lg,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  wishCardHighlight: {
    backgroundColor: '#FFE9DF',
    borderColor: 'rgba(255, 92, 0, 0.2)',
  },
  wishCardBg1: {
    backgroundColor: '#FFF3EE',
  },
  wishCardBg2: {
    backgroundColor: '#FFF5F1',
  },
  wishCardBg3: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
  },
  wishCardBg4: {
    backgroundColor: '#FFFBF8',
  },
  wishCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  wishAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  wishAvatarText: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.white,
  },
  wishCardHeaderText: {
    flex: 1,
  },
  wishSenderName: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.dark,
  },
  wishTimestamp: {
    fontSize: 11,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  wishEmoji: {
    fontSize: 24,
  },
  wishMessage: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.dark,
    lineHeight: 20,
  },
  wishInputBar: {
    backgroundColor: Colors.white,
    borderTopWidth: 0.8,
    borderTopColor: '#EEEEEE',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  inputWish: {
    flex: 1,
    backgroundColor: '#FFF3EB',
    borderWidth: 0.8,
    borderColor: Colors.primary,
    borderRadius: 25,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    minHeight: 46,
  },
  inputWishField: {
    fontSize: 13,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.dark,
    padding: 0,
    margin: 0,
  },
  wishSendButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  wishSendButtonDisabled: {
    opacity: 0.5,
  },
  bottomNav: {
    backgroundColor: Colors.white,
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  navBar: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 3000,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 11,
    paddingHorizontal: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navItemActive: {},
  navLabel: {
    fontSize: 11,
    fontFamily: Typography.fontFamily.regular,
    color: '#AAAAAA',
  },
  navLabelActive: {
    color: Colors.primary,
  },
  createButton: {
    marginLeft: Spacing.md,
    marginBottom: 3,
  },
  createIcon: {
    width: 63,
    height: 63,
    borderRadius: 31.5,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
