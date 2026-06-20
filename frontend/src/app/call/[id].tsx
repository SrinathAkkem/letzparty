import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Image, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography } from '@/constants/theme';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/auth';
import { format } from 'date-fns';

export default function PreJoinScreen() {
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
      
      {/* Decorative Background */}
      <View style={styles.decorativeBackground}>
        <View style={[styles.star, { top: 94, left: 34, width: 43, height: 43, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 154, left: 191, width: 43, height: 43, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 256, left: 142, width: 43, height: 43, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 144, right: 37, width: 31, height: 31, transform: [{ rotate: '135deg' }] }]} />
        
        {/* Sparkle lines */}
        <View style={[styles.sparklePlus, { top: 60, left: 159 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
        <View style={[styles.sparklePlus, { top: 237, left: 334 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={16} color={Colors.dark} />
        </Pressable>

        {/* Share Button */}
        <Pressable 
          style={styles.shareInviteButton} 
          onPress={() => router.push(`/party/invite/${id}` as any)}
        >
          <Ionicons name="share-outline" size={16} color={Colors.primary} />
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

        {/* Camera Preview Section */}
        <View style={styles.previewSection}>
          <Pressable 
            style={styles.cameraPreview}
            onPress={() => router.push(`/call/camera-preview?id=${id}`)}
          >
            <View style={styles.cameraControls}>
              <Pressable 
                style={styles.controlButton} 
                onPress={(e) => {
                  e.stopPropagation();
                  setVideoEnabled(!videoEnabled);
                }}
              >
                <Ionicons 
                  name={videoEnabled ? "videocam-outline" : "videocam-off-outline"} 
                  size={17} 
                  color={Colors.primary} 
                />
              </Pressable>
              
              <Pressable 
                style={styles.controlButton} 
                onPress={(e) => {
                  e.stopPropagation();
                  setAudioEnabled(!audioEnabled);
                }}
              >
                <Ionicons 
                  name={audioEnabled ? "volume-high-outline" : "volume-mute-outline"} 
                  size={17} 
                  color={Colors.primary} 
                />
              </Pressable>
              
              <Pressable 
                style={styles.controlButton} 
                onPress={(e) => {
                  e.stopPropagation();
                  setMicEnabled(!micEnabled);
                }}
              >
                <Ionicons 
                  name={micEnabled ? "mic-outline" : "mic-off-outline"} 
                  size={17} 
                  color={Colors.primary} 
                />
              </Pressable>
            </View>
            
            <View style={styles.cameraLabel}>
              <View style={styles.cameraLabelContent}>
                <Text style={styles.youLabel}>You</Text>
                <Text style={styles.yourName}>{displayName}</Text>
              </View>
              <Ionicons name="videocam" size={14} color="#10B981" />
            </View>
          </Pressable>

          {/* Inside Now Section */}
          <View style={styles.insideSection}>
            <Text style={styles.insideLabel}>INSIDE NOW</Text>
            <Text style={styles.insideCount}>{activeGuests.length}</Text>
            <Text style={styles.insideText}>guests joined</Text>
            
            <View style={styles.guestList}>
              {activeGuests.slice(0, 4).map((guest: any, index: number) => {
                const colors = ['#4A90D9', Colors.primary, '#9B7DD4', '#10B981'];
                const initials = guest.username ? guest.username.substring(0, 2).toUpperCase() : '??';
                
                return (
                  <View key={guest.user_id || index} style={styles.guestItem}>
                    <View style={[styles.avatar, { backgroundColor: colors[index % colors.length] }]}>
                      <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <Text style={styles.guestName}>{guest.username || guest.display_name}</Text>
                    {guest.is_host && (
                      <View style={styles.hostBadge}>
                        <Text style={styles.hostBadgeText}>Host</Text>
                      </View>
                    )}
                  </View>
                );
              })}
              {activeGuests.length > 4 && (
                <Text style={styles.moreText}>+{activeGuests.length - 4} more</Text>
              )}
            </View>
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

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Join Button */}
      <View style={styles.bottomArea}>
        <Pressable 
          style={styles.joinButton} 
          onPress={handleJoin}
          disabled={joinMutation.isPending}
        >
          {joinMutation.isPending ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons name="videocam" size={30} color={Colors.white} />
              <Text style={styles.joinButtonText}>Ask to join </Text>
            </>
          )}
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
  decorativeBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 400,
    opacity: 0.5,
    zIndex: 0,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFB184',
  },
  sparklePlus: {
    position: 'absolute',
    width: 16,
    height: 16,
  },
  sparkleVertical: {
    position: 'absolute',
    width: 1.5,
    height: 14,
    backgroundColor: '#FFB450',
    opacity: 0.5,
    left: 7,
    top: 1,
  },
  sparkleHorizontal: {
    position: 'absolute',
    width: 14,
    height: 1.5,
    backgroundColor: '#FFB450',
    opacity: 0.5,
    left: 1,
    top: 7,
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
    marginBottom: 30,
  },
  shareInviteButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    width: 38,
    height: 38,
    backgroundColor: '#F7F7F7',
    borderRadius: 10,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  partyCard: {
    flexDirection: 'row',
    backgroundColor: '#FFDFCE',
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
    fontFamily: Typography.fontFamily.bold,
    color: Colors.dark,
    marginBottom: 3,
  },
  partyHost: {
    fontSize: 12,
    fontFamily: Typography.fontFamily.regular,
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
    fontFamily: Typography.fontFamily.regular,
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
    fontFamily: Typography.fontFamily.bold,
    color: '#10B981',
  },
  previewSection: {
    flexDirection: 'row',
    gap: 11,
    marginBottom: 20,
  },
  cameraPreview: {
    width: 176,
    height: 319,
    backgroundColor: Colors.dark,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    overflow: 'hidden',
    position: 'relative',
  },
  cameraControls: {
    flexDirection: 'row',
    gap: 7,
    position: 'absolute',
    bottom: 80,
    left: 33,
    right: 33,
    zIndex: 2,
  },
  controlButton: {
    width: 32,
    height: 32,
    backgroundColor: '#EEEEEE',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1.4 },
    shadowOpacity: 0.25,
    shadowRadius: 2.8,
    elevation: 3,
  },
  cameraLabel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 50,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  cameraLabelContent: {
    flex: 1,
  },
  youLabel: {
    fontSize: 12,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.dark,
    marginBottom: 2,
  },
  yourName: {
    fontSize: 10,
    fontFamily: Typography.fontFamily.regular,
    color: '#AAAAAA',
  },
  insideSection: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    padding: 12,
  },
  insideLabel: {
    fontSize: 11,
    fontFamily: Typography.fontFamily.bold,
    color: '#AAAAAA',
    letterSpacing: 1,
    marginBottom: 4,
  },
  insideCount: {
    fontSize: 40,
    fontFamily: Typography.fontFamily.extraBold,
    color: Colors.dark,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  insideText: {
    fontSize: 12,
    fontFamily: Typography.fontFamily.regular,
    color: '#AAAAAA',
    marginBottom: 16,
  },
  guestList: {
    gap: 10,
  },
  guestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 31,
    height: 31,
    borderRadius: 16,
    borderWidth: 1.6,
    borderColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 11,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.white,
  },
  guestName: {
    flex: 1,
    fontSize: 12,
    fontFamily: Typography.fontFamily.medium,
    color: Colors.dark,
  },
  hostBadge: {
    backgroundColor: '#FFF3EE',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
  },
  hostBadgeText: {
    fontSize: 9,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.primary,
  },
  moreText: {
    fontSize: 11,
    fontFamily: Typography.fontFamily.regular,
    color: '#AAAAAA',
    marginTop: 4,
  },
  nameSection: {
    marginBottom: 20,
  },
  nameLabel: {
    fontSize: 13,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.dark,
    marginBottom: 10,
  },
  nameInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 0.85,
    borderColor: 'rgba(204, 204, 204, 0.8)',
    borderRadius: 15,
    height: 57,
    paddingHorizontal: 19,
  },
  nameIcon: {
    marginRight: 10,
  },
  nameTextInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.dark,
  },
  bottomArea: {
    position: 'absolute',
    bottom: 20,
    left: 24,
    right: 24,
  },
  joinButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderRadius: 40,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  joinButtonText: {
    fontSize: 20,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.white,
  },
});
