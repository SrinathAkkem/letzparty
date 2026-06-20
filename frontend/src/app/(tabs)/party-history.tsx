import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../../constants/theme';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/auth';

interface PartyHistoryCardProps {
  party: any;
  isHost: boolean;
  onPress: () => void;
}

const PartyHistoryCard: React.FC<PartyHistoryCardProps> = ({ party, isHost, onPress }) => {
  const getIconBackgroundColor = (partyType: string) => {
    const colors: Record<string, string> = {
      birthday: '#fff3ee',
      graduation: '#f0fff7',
      anniversary: '#f8f4ff',
      celebration: '#fffbf0',
      wedding: '#f0f5ff',
      casual: '#f7f7f7',
      private: '#f7f7f7',
    };
    return colors[partyType] || '#f7f7f7';
  };

  const getIconColor = (partyType: string) => {
    const colors: Record<string, string> = {
      birthday: Colors.primary,
      graduation: '#10b981',
      anniversary: '#803dff',
      celebration: '#e0a020',
      wedding: '#4a90d9',
      casual: '#7a7a7a',
      private: '#7a7a7a',
    };
    return colors[partyType] || '#7a7a7a';
  };

  const getIconName = (partyType: string): keyof typeof Ionicons.glyphMap => {
    const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
      birthday: 'gift-outline',
      graduation: 'school-outline',
      anniversary: 'heart-outline',
      celebration: 'sparkles-outline',
      wedding: 'heart-circle-outline',
      casual: 'people-outline',
      private: 'lock-closed-outline',
    };
    return icons[partyType] || 'calendar-outline';
  };

  const formatDateTime = () => {
    if (!party.scheduled_for) return '';
    const date = new Date(party.scheduled_for);
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const time = party.scheduled_time || date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${month} ${day} · ${time}`;
  };

  const formatDuration = () => {
    if (!party.duration_minutes) return '';
    const hours = Math.floor(party.duration_minutes / 60);
    const minutes = party.duration_minutes % 60;
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  };

  const guestCount = party.participants?.length || party.participant_count || 0;

  return (
    <Pressable style={styles.historyCard} onPress={onPress}>
      <View style={[styles.historyIcon, { backgroundColor: getIconBackgroundColor(party.party_type) }]}>
        <Ionicons name={getIconName(party.party_type)} size={24} color={getIconColor(party.party_type)} />
      </View>
      <View style={styles.historyInfo}>
        <Text style={styles.historyName} numberOfLines={1}>
          {party.title}
        </Text>
        <Text style={styles.historyDetails}>
          {formatDateTime()} · {guestCount} guests · {formatDuration()}
        </Text>
      </View>
      <View style={[styles.historyBadge, isHost ? styles.badgeHosted : styles.badgeAttended]}>
        <Text style={[styles.badgeText, isHost ? styles.badgeTextHosted : styles.badgeTextAttended]}>
          {isHost ? 'Hosted' : 'Attended'}
        </Text>
      </View>
    </Pressable>
  );
};

export default function PartyHistoryScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  // Fetch party history from API
  const { data: parties = [], isLoading } = useQuery({
    queryKey: ['party-history'],
    queryFn: async () => {
      const response = await api.parties.getHistory();
      return response.data;
    },
  });

  // Group parties by month and year
  const groupedParties = parties.reduce((acc: Record<string, any[]>, party: any) => {
    if (!party.scheduled_for) return acc;
    
    const date = new Date(party.scheduled_for);
    const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    
    if (!acc[monthYear]) {
      acc[monthYear] = [];
    }
    acc[monthYear].push(party);
    return acc;
  }, {});

  const handlePartyPress = (partyId: string) => {
    router.push(`/call/${partyId}`);
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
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
          <Text style={styles.topBarTitle}>Party History</Text>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {Object.entries(groupedParties).map(([monthYear, monthParties]) => (
          <View key={monthYear}>
            <Text style={styles.monthHeader}>{monthYear}</Text>
            {monthParties.map((party: any) => (
              <PartyHistoryCard
                key={party.id}
                party={party}
                isHost={party.creator_id === user?.id}
                onPress={() => handlePartyPress(party.id)}
              />
            ))}
          </View>
        ))}

        {parties.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No party history yet</Text>
            <Text style={styles.emptySubtext}>
              Your completed parties will appear here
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
          <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)/memories')}>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: 100,
  },
  monthHeader: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#7e7c7c',
    letterSpacing: 1.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 0.8,
    borderColor: Colors.textSecondary,
    gap: Spacing.sm,
  },
  historyIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyInfo: {
    flex: 1,
  },
  historyName: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  historyDetails: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  historyBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 0.8,
  },
  badgeHosted: {
    backgroundColor: 'rgba(255, 92, 0, 0.08)',
    borderColor: 'rgba(255, 92, 0, 0.15)',
  },
  badgeAttended: {
    backgroundColor: Colors.background,
    borderColor: Colors.border,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
  },
  badgeTextHosted: {
    color: Colors.primary,
  },
  badgeTextAttended: {
    color: Colors.textSecondary,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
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
