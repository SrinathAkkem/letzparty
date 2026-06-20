import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Image, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '@/constants/theme';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/auth';

export default function CameraPreviewScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const [displayName, setDisplayName] = useState(user?.username || '');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);

  const { data: party, isLoading } = useQuery({
    queryKey: ['party', id],
    queryFn: async () => {
      if (!id) throw new Error('Party ID required');
      const response = await api.parties.get(id);
      return response.data;
    },
    enabled: !!id,
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error('Party ID required');
      if (!displayName.trim()) throw new Error('Display name required');
      const response = await api.parties.join(id, displayName);
      return response.data;
    },
    onSuccess: () => {
      router.replace(`/call/live/${id}`);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to join party');
    },
  });

  const handleJoin = () => {
    if (!displayName.trim()) {
      Alert.alert('Required', 'Please enter your display name');
      return;
    }
    joinMutation.mutate();
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!party) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorText}>Party not found</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const activeGuests = party.participants?.filter((p: any) => p.status === 'joined') || [];
  const hostName = party.host_name || party.participants?.find((p: any) => p.is_host)?.username || 'Host';

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={16} color={Colors.dark} />
        </Pressable>

        {/* Party Info Card */}
        <View style={styles.partyCard}>
          <Image
            source={
              party.cover_image_url
                ? { uri: party.cover_image_url }
                : require('@/assets/images/party-preview-priya.png')
            }
            style={styles.partyImage}
            resizeMode="cover"
          />
          <View style={styles.partyInfo}>
            <Text style={styles.partyTitle}>{party.title}</Text>
            <Text style={styles.partyHost}>Hosted by {hostName}</Text>
            <View style={styles.partyMeta}>
              <Text style={styles.partyTime}>{party.scheduled_time}</Text>
              {party.status === 'ongoing' && (
                <View style={styles.liveBadge}>
                  <Text style={styles.liveBadgeText}>● Live</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Preview Label */}
        <View style={styles.previewLabel}>
          <Text style={styles.previewText}>Preview</Text>
        </View>

        {/* Full Camera Preview */}
        <View style={styles.cameraPreview}>
          {/* Camera placeholder - "Your Camera" text */}
          <Text style={styles.cameraPlaceholder}>Your Camera</Text>

          {/* Camera Controls at bottom */}
          <View style={styles.cameraControls}>
            <Pressable
              style={styles.controlButton}
              onPress={() => setVideoEnabled(!videoEnabled)}
            >
              <Ionicons
                name={videoEnabled ? "videocam" : "videocam-off"}
                size={24}
                color={Colors.primary}
              />
            </Pressable>

            <Pressable
              style={styles.controlButton}
              onPress={() => setAudioEnabled(!audioEnabled)}
            >
              <Ionicons
                name={audioEnabled ? "volume-high" : "volume-mute"}
                size={24}
                color={Colors.primary}
              />
            </Pressable>

            <Pressable
              style={styles.controlButton}
              onPress={() => setMicEnabled(!micEnabled)}
            >
              <Ionicons
                name={micEnabled ? "mic" : "mic-off"}
                size={24}
                color={Colors.primary}
              />
            </Pressable>
          </View>

          {/* Display Name at bottom */}
          <View style={styles.nameDisplay}>
            <Text style={styles.nameText}>{displayName}</Text>
          </View>
        </View>

        {/* Display Name Input */}
        <View style={styles.nameSection}>
          <Text style={styles.nameLabel}>Your display name</Text>
          <View style={styles.nameInput}>
            <Ionicons name="person-outline" size={19} color={Colors.primary} style={styles.nameIcon} />
            <TextInput
              style={styles.nameTextInput}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Enter your name"
              placeholderTextColor="#AAAAAA"
            />
          </View>
        </View>

        {/* Inside Now Section */}
        <View style={styles.insideSection}>
          <Text style={styles.insideLabel}>INSIDE NOW</Text>

          <View style={styles.guestList}>
            {activeGuests.slice(0, 4).map((guest: any, index: number) => {
              const colors = ['#4A90D9', Colors.primary, '#9B7DD4', '#10B981'];
              const initials = guest.username ? guest.username.substring(0, 2).toUpperCase() : '??';

              return (
                <View key={guest.user_id || index} style={styles.avatar}>
                  <View style={[styles.avatarCircle, { backgroundColor: colors[index % colors.length] }]}>
                    <Text style={styles.avatarText}>{initials}</Text>
                  </View>
                </View>
              );
            })}
            {activeGuests.length > 4 && (
              <Text style={styles.moreText}>+{activeGuests.length - 4} more</Text>
            )}
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  backButton: {
    width: 38,
    height: 38,
    backgroundColor: '#F7F7F7',
    borderRadius: 10,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  partyCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 92, 0, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    padding: 8,
    marginBottom: 16,
    overflow: 'hidden',
  },
  partyImage: {
    width: 130,
    height: 96,
    borderRadius: 10,
  },
  partyInfo: {
    flex: 1,
    marginLeft: 20,
    paddingVertical: 10,
  },
  partyTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.dark,
    marginBottom: 3,
  },
  partyHost: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#7A7A7A',
    marginBottom: 12,
  },
  partyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partyTime: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#7A7A7A',
  },
  liveBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 0.8,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  liveBadgeText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#10B981',
  },
  previewLabel: {
    marginBottom: 8,
  },
  previewText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#000000',
  },
  cameraPreview: {
    width: '100%',
    height: 547,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  cameraPlaceholder: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.5)',
    position: 'absolute',
    top: 20,
  },
  cameraControls: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 13,
    justifyContent: 'center',
  },
  controlButton: {
    width: 54,
    height: 54,
    backgroundColor: '#EEEEEE',
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  nameDisplay: {
    position: 'absolute',
    bottom: 20,
  },
  nameText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.white,
  },
  nameSection: {
    marginBottom: 20,
  },
  nameLabel: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  nameInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 0.8,
    borderColor: '#CCCCCC',
    borderRadius: 15,
    paddingHorizontal: 16,
    height: 57,
  },
  nameIcon: {
    marginRight: 12,
  },
  nameTextInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#1A1A1A',
  },
  insideSection: {
    marginBottom: 20,
  },
  insideLabel: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#AAAAAA',
    letterSpacing: 1,
    marginBottom: 12,
  },
  guestList: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: -8,
  },
  avatar: {
    marginLeft: -8,
  },
  avatarCircle: {
    width: 31.2,
    height: 31.2,
    borderRadius: 15.6,
    borderWidth: 1.6,
    borderColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.white,
  },
  moreText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    marginLeft: 16,
  },
});
