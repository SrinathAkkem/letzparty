import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Image, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '../../constants/theme';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api';

type FilterType = 'all' | 'photos' | 'videos' | 'expiring';

export default function MemoriesScreen() {
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  // Fetch memory statistics
  const { data: stats } = useQuery({
    queryKey: ['memory-stats'],
    queryFn: async () => {
      const response = await api.memories.getStats();
      return response.data;
    },
  });

  // Fetch memories by party
  const { data: partiesWithMemories = [], isLoading } = useQuery({
    queryKey: ['memories-by-party', activeFilter],
    queryFn: async () => {
      const response = await api.memories.getByParty();
      return response.data;
    },
  });

  const getDaysLeft = (expiresAt: string) => {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffTime = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatDuration = (minutes?: number) => {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  };

  const handleDownloadAll = () => {
    Alert.alert('Download All', 'Downloading all memories...');
  };

  const showExpiryWarning = stats && stats.expiring > 0;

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

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Memories</Text>
        </View>

        {/* Filter Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
          <Pressable
            style={[styles.filterPill, activeFilter === 'all' && styles.filterPillActive]}
            onPress={() => setActiveFilter('all')}
          >
            <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
              All
            </Text>
            {stats && (
              <View style={[styles.filterBadge, activeFilter === 'all' && styles.filterBadgeActive]}>
                <Text style={[styles.filterBadgeText, activeFilter === 'all' && styles.filterBadgeTextActive]}>
                  {stats.total}
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={[styles.filterPill, activeFilter === 'photos' && styles.filterPillActive]}
            onPress={() => setActiveFilter('photos')}
          >
            <Text style={[styles.filterText, activeFilter === 'photos' && styles.filterTextActive]}>
              Photos
            </Text>
            {stats && (
              <View style={[styles.filterBadge, activeFilter === 'photos' && styles.filterBadgeActive]}>
                <Text style={[styles.filterBadgeText, activeFilter === 'photos' && styles.filterBadgeTextActive]}>
                  {stats.photos}
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={[styles.filterPill, activeFilter === 'videos' && styles.filterPillActive]}
            onPress={() => setActiveFilter('videos')}
          >
            <Text style={[styles.filterText, activeFilter === 'videos' && styles.filterTextActive]}>
              Videos
            </Text>
            {stats && (
              <View style={[styles.filterBadge, activeFilter === 'videos' && styles.filterBadgeActive]}>
                <Text style={[styles.filterBadgeText, activeFilter === 'videos' && styles.filterBadgeTextActive]}>
                  {stats.videos}
                </Text>
              </View>
            )}
          </Pressable>

          <Pressable
            style={[styles.filterPill, activeFilter === 'expiring' && styles.filterPillActive]}
            onPress={() => setActiveFilter('expiring')}
          >
            <Text style={[styles.filterText, activeFilter === 'expiring' && styles.filterTextActive]}>
              Expiring
            </Text>
            {stats && stats.expiring > 0 && (
              <View style={[styles.filterBadge, activeFilter === 'expiring' && styles.filterBadgeActive]}>
                <Text style={[styles.filterBadgeText, activeFilter === 'expiring' && styles.filterBadgeTextActive]}>
                  {stats.expiring}
                </Text>
              </View>
            )}
          </Pressable>
        </ScrollView>
      </View>

      {/* Scrollable Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Expiry Warning Banner */}
        {showExpiryWarning && (
          <View style={styles.urgencyBanner}>
            <Ionicons name="warning-outline" size={20} color="#e0a020" />
            <View style={{ flex: 1 }}>
              <Text style={styles.urgencyTitle}>Memories expire in 7 days!</Text>
              <Text style={styles.urgencySubtitle}>Download before they're gone forever.</Text>
            </View>
            <Pressable style={styles.urgencyBtn} onPress={handleDownloadAll}>
              <Text style={styles.urgencyBtnText}>Save now</Text>
            </Pressable>
          </View>
        )}

        {/* Party Memory Cards */}
        {partiesWithMemories.map((party: any) => {
          const daysLeft = party.memories[0] ? getDaysLeft(party.memories[0].expires_at) : 0;
          
          return (
            <View key={party.party_id} style={styles.partyCard}>
              <View style={styles.partyHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.partyTitle}>{party.party_title}</Text>
                  <Text style={styles.partyDetails}>
                    · {formatDate(party.party_date)} · {party.memory_count} memories
                    {party.party_duration && ` · ${formatDuration(party.party_duration)}`}
                  </Text>
                </View>
                <View style={styles.expiryBadge}>
                  <Text style={styles.expiryBadgeText}>{daysLeft}</Text>
                  <Text style={styles.expiryBadgeLabel}>days left</Text>
                </View>
              </View>

              {/* Memory Thumbnails (first 3) */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.memoryRow}>
                {party.memories.slice(0, 3).map((memory: any) => (
                  <Pressable
                    key={memory.id}
                    style={styles.memoryThumb}
                    onPress={() => router.push(`/memory/${memory.id}`)}
                  >
                    {memory.media_url ? (
                      <Image source={{ uri: memory.media_url }} style={styles.memoryImage} />
                    ) : (
                      <View style={[styles.memoryImage, { backgroundColor: Colors.background }]}>
                        <Ionicons 
                          name={memory.media_type === 'video' ? 'videocam-outline' : 'image-outline'} 
                          size={32} 
                          color={Colors.textSecondary} 
                        />
                      </View>
                    )}
                    {memory.media_type === 'video' && (
                      <View style={styles.playIcon}>
                        <Ionicons name="play" size={16} color={Colors.white} />
                      </View>
                    )}
                    <View style={styles.memoryExpiryBadge}>
                      <Text style={styles.memoryExpiryText}>{getDaysLeft(memory.expires_at)}d left</Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          );
        })}

        {partiesWithMemories.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="images-outline" size={64} color={Colors.textSecondary} />
            <Text style={styles.emptyText}>No memories yet</Text>
            <Text style={styles.emptySubtext}>
              Your party memories will appear here
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Download All Bar */}
      {partiesWithMemories.length > 0 && (
        <View style={styles.downloadBar}>
          <Pressable style={styles.downloadBtn} onPress={handleDownloadAll}>
            <Ionicons name="download-outline" size={20} color={Colors.white} />
            <Text style={styles.downloadBtnText}>Download All Memories</Text>
          </Pressable>
        </View>
      )}

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navBar}>
          <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)')}>
            <Ionicons name="home-outline" size={24} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Home</Text>
          </Pressable>
          <Pressable style={styles.navItem}>
            <Ionicons name="images" size={24} color={Colors.primary} />
            <Text style={[styles.navLabel, styles.navLabelActive]}>memories</Text>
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
  header: {
    paddingTop: 50,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTop: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.text,
  },
  filterContainer: {
    paddingHorizontal: Spacing.md,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    marginRight: Spacing.xs,
  },
  filterPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: Colors.text,
  },
  filterTextActive: {
    color: Colors.white,
  },
  filterBadge: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: Colors.background,
  },
  filterBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterBadgeText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
  },
  filterBadgeTextActive: {
    color: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 150,
  },
  urgencyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff5ee',
    borderWidth: 1,
    borderColor: '#e0a020',
    borderRadius: 16,
    padding: Spacing.md,
    margin: Spacing.md,
    gap: Spacing.sm,
  },
  urgencyTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
  },
  urgencySubtitle: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  urgencyBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.primary,
  },
  urgencyBtnText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  partyCard: {
    margin: Spacing.md,
    padding: Spacing.md,
    borderRadius: 15,
    backgroundColor: Colors.white,
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  partyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  partyTitle: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
  },
  partyDetails: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  expiryBadge: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 92, 0, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 0, 0.15)',
  },
  expiryBadgeText: {
    fontSize: 18,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.primary,
  },
  expiryBadgeLabel: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.primary,
  },
  memoryRow: {
    marginTop: Spacing.xs,
  },
  memoryThumb: {
    width: 120,
    height: 180,
    borderRadius: 12,
    marginRight: Spacing.xs,
    overflow: 'hidden',
  },
  memoryImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -16 }, { translateY: -16 }],
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memoryExpiryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  memoryExpiryText: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 100,
    paddingHorizontal: Spacing.lg,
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
  downloadBar: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 16,
    backgroundColor: '#111111',
    gap: 8,
  },
  downloadBtnText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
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
  navLabelActive: {
    color: Colors.primary,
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
