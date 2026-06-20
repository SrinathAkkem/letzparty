import { View, Text, ScrollView, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, PartyWebSocket } from '@/services/api';
import { useAuthStore } from '@/store/auth';

export default function LiveCallScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [ws, setWs] = useState<PartyWebSocket | null>(null);
  const [participants, setParticipants] = useState<any[]>([]);

  // Fetch party details
  const { data: party, isLoading } = useQuery({
    queryKey: ['party', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.parties.get(id);
      return response.data;
    },
    enabled: !!id,
  });

  // WebSocket connection for real-time updates
  useEffect(() => {
    if (!id || !user) return;

    const websocket = new PartyWebSocket(id, user.id);
    
    websocket.onParticipantJoined = (participant) => {
      setParticipants((prev) => [...prev, participant]);
    };

    websocket.onParticipantLeft = (participantId) => {
      setParticipants((prev) => prev.filter((p) => p.id !== participantId));
    };

    websocket.onMediaToggle = ({ participantId, type, enabled }) => {
      setParticipants((prev) =>
        prev.map((p) =>
          p.id === participantId
            ? { ...p, [`${type}Enabled`]: enabled }
            : p
        )
      );
    };

    setWs(websocket);

    return () => {
      websocket.close();
    };
  }, [id, user]);

  // Sync participants from party data
  useEffect(() => {
    if (party?.participants) {
      setParticipants(party.participants.filter((p: any) => p.status === 'joined'));
    }
  }, [party]);

  const handleToggleVideo = () => {
    setVideoEnabled(!videoEnabled);
    ws?.toggleMedia('video', !videoEnabled);
  };

  const handleToggleMic = () => {
    setMicEnabled(!micEnabled);
    ws?.toggleMedia('audio', !micEnabled);
  };

  const handleToggleAudio = () => {
    setAudioEnabled(!audioEnabled);
  };

  const handleLeave = () => {
    Alert.alert(
      'Leave Call',
      'Are you sure you want to leave this call?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            ws?.close();
            router.back();
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!party) {
    return (
      <View style={styles.centerContent}>
        <Text style={styles.errorText}>Party not found</Text>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const host = participants.find((p) => p.is_host);
  const guests = participants.filter((p) => !p.is_host);
  const currentUser = participants.find((p) => p.id === user?.id);
  const isHost = host?.id === user?.id;

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Scrollable Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <Pressable style={styles.backBtn} onPress={handleLeave}>
          <Ionicons name="chevron-back" size={16} color={Colors.dark} />
        </Pressable>

        {/* Party Header */}
        <View style={styles.header}>
          <Text style={styles.partyTitle}>{party.name}</Text>
          
          <View style={styles.headerRight}>
            {/* Live Badge */}
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Live</Text>
            </View>

            {/* Guests Count */}
            <View style={styles.guestsPill}>
              <Ionicons name="people" size={12} color={Colors.textSecondary} />
              <Text style={styles.guestsText}>{participants.length} guests</Text>
            </View>
          </View>
        </View>

        {/* Host Tile - Large */}
        {host && (
          <View style={styles.hostTile}>
            {/* Host Avatar */}
            <View style={styles.hostAvatar}>
              <Text style={styles.hostInitials}>{getInitials(host.username || host.display_name || 'Host')}</Text>
            </View>

            {/* Host Label */}
            <View style={styles.hostLabel}>
              <View style={styles.hostTag}>
                <Text style={styles.hostTagText}>HOST</Text>
              </View>
              <Text style={styles.hostName}>{host.username || host.display_name}</Text>
            </View>

            {/* Mic Icon */}
            {!host.audioEnabled && (
              <View style={styles.hostMicIcon}>
                <Ionicons name="mic-off" size={10} color={Colors.primary} opacity={0.9} />
              </View>
            )}
          </View>
        )}

        {/* Guest Tiles - Grid */}
        <View style={styles.guestGrid}>
          {guests.map((guest, index) => {
            const isCurrentUser = guest.id === user?.id;
            return (
              <View
                key={guest.id || index}
                style={[
                  styles.guestTile,
                  isCurrentUser && styles.guestTileActive,
                ]}
              >
                {/* Guest Avatar */}
                <View style={styles.guestAvatar}>
                  <Text style={styles.guestInitials}>
                    {getInitials(guest.username || guest.display_name || 'Guest')}
                  </Text>
                </View>

                {/* Mic Icon */}
                {!guest.audioEnabled && (
                  <View style={styles.guestMicIcon}>
                    <Ionicons name="mic-off" size={10} color={Colors.primary} opacity={0.9} />
                  </View>
                )}

                {/* Guest Name Tag */}
                <View style={styles.guestNameTag}>
                  {isCurrentUser && (
                    <Ionicons name="person" size={10} color={Colors.white} />
                  )}
                  <Text style={styles.guestNameText} numberOfLines={1}>
                    {isCurrentUser ? 'You' : (guest.display_name || guest.username)?.slice(0, 14) + (guest.display_name?.length > 14 ? '....' : '')}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ height: 180 }} />
      </ScrollView>

      {/* Bottom Controls - Fixed */}
      <View style={styles.bottomContainer}>
        {/* Media Controls */}
        <View style={styles.controls}>
          {/* Mic */}
          <Pressable
            style={styles.controlButton}
            onPress={handleToggleMic}
          >
            <Ionicons
              name={micEnabled ? 'mic' : 'mic-off'}
              size={20}
              color={Colors.primary}
            />
          </Pressable>

          {/* Video */}
          <Pressable
            style={styles.controlButton}
            onPress={handleToggleVideo}
          >
            <Ionicons
              name={videoEnabled ? 'videocam' : 'videocam-off'}
              size={20}
              color={Colors.primary}
            />
          </Pressable>

          {/* Screen Share */}
          <Pressable
            style={styles.controlButton}
            onPress={() => Alert.alert('Screen Share', 'Coming soon')}
          >
            <Ionicons
              name="desktop"
              size={20}
              color={Colors.primary}
            />
          </Pressable>

          {/* More Options */}
          <Pressable
            style={styles.controlButton}
            onPress={() => Alert.alert('More Options', 'Coming soon')}
          >
            <Ionicons
              name="ellipsis-horizontal"
              size={20}
              color={Colors.primary}
            />
          </Pressable>

          {/* Add Queue */}
          <Pressable
            style={styles.controlButton}
            onPress={() => Alert.alert('Add to Queue', 'Coming soon')}
          >
            <Ionicons
              name="add-circle-outline"
              size={24}
              color={Colors.primary}
            />
          </Pressable>
        </View>

        {/* Navigation Bar */}
        <View style={styles.navBar}>
          {/* Chat */}
          <Pressable
            style={styles.navItem}
            onPress={() => router.push(`/party/chat/${id}`)}
          >
            <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Chat</Text>
          </Pressable>

          {/* Wishes */}
          <Pressable
            style={styles.navItem}
            onPress={() => router.push(`/party/wishes/${id}` as any)}
          >
            <Ionicons name="gift-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Wishes</Text>
          </Pressable>

          {/* Filters */}
          <Pressable style={styles.navItem}>
            <Ionicons name="color-filter-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Filters</Text>
          </Pressable>

          {/* Music */}
          <Pressable style={styles.navItem}>
            <Ionicons name="musical-notes-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Music</Text>
          </Pressable>
        </View>

        {/* Create Button */}
        <Pressable
          style={styles.createButton}
          onPress={() => router.push('/call/create')}
        >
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
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  errorText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: Typography.sizes.lg,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  backButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing['2xl'],
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
  },
  backButtonText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: Typography.sizes.base,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: 70,
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 20,
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing['2xl'],
  },
  partyTitle: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 15,
    fontWeight: Typography.weights.bold as any,
    color: Colors.dark,
    letterSpacing: -0.3,
    flex: 1,
    marginRight: Spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 0.8,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
  },
  liveText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 11,
    fontWeight: Typography.weights.bold as any,
    color: '#10B981',
  },
  guestsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 6,
    gap: 4,
  },
  guestsText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 11,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.textSecondary,
  },
  hostTile: {
    width: '100%',
    height: 243,
    backgroundColor: '#2A1A10',
    borderWidth: 1.6,
    borderColor: Colors.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  hostAvatar: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hostInitials: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 24,
    fontWeight: Typography.weights.bold as any,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  hostLabel: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    backdropFilter: 'blur(4px)',
    borderRadius: 8,
    paddingVertical: 5,
    paddingHorizontal: 10,
    gap: 10,
  },
  hostTag: {
    backgroundColor: 'rgba(255, 92, 0, 0.2)',
    borderRadius: 4,
    paddingVertical: 0,
    paddingHorizontal: 5,
  },
  hostTagText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 10,
    fontWeight: Typography.weights.bold as any,
    color: Colors.primary,
  },
  hostName: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 12,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.white,
  },
  hostMicIcon: {
    position: 'absolute',
    top: 12,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  guestTile: {
    width: '48.8%',
    height: 166,
    backgroundColor: '#252525',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    position: 'relative',
  },
  guestTileActive: {
    borderWidth: 5,
    borderColor: '#10B981',
  },
  guestAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#9B7DD4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestInitials: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 15,
    fontWeight: Typography.weights.bold as any,
    color: Colors.white,
  },
  guestMicIcon: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestNameTag: {
    position: 'absolute',
    bottom: 7,
    left: 7,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 6,
    paddingVertical: 2,
    paddingHorizontal: 5,
    gap: 4,
  },
  guestNameText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 10,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.white,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.xl,
    paddingBottom: 40,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.lg,
  },
  controlButton: {
    width: 45.6,
    height: 45.6,
    borderRadius: 30,
    backgroundColor: '#FFF3EE',
    borderWidth: 0.8,
    borderColor: '#FFD4BB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: Colors.white,
    borderRadius: 3000,
    paddingVertical: 11,
    paddingHorizontal: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  navItem: {
    alignItems: 'center',
    gap: 4,
  },
  navLabel: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 11,
    fontWeight: Typography.weights.semibold as any,
    color: Colors.textSecondary,
  },
  createButton: {
    position: 'absolute',
    bottom: 58,
    right: 20,
    width: 63.24,
    height: 63.24,
    borderRadius: 31.62,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
