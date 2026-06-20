import { View, Text, ScrollView, Pressable, StyleSheet, Image, ActivityIndicator, Alert } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/auth';
import * as ImagePicker from 'expo-image-picker';

export default function ProfileScreen() {
  const router = useRouter();
  const { user: authUser } = useAuthStore();
  const [uploadingImage, setUploadingImage] = useState(false);

  // Fetch user profile data
  const { data: user, isLoading, refetch } = useQuery({
    queryKey: ['user', authUser?.id],
    queryFn: async () => {
      if (!authUser?.id) throw new Error('User ID required');
      const response = await api.users.get(authUser.id);
      return response.data;
    },
    enabled: !!authUser?.id,
  });

  // Fetch user's parties
  const { data: userParties = [] } = useQuery({
    queryKey: ['user-parties', authUser?.id],
    queryFn: async () => {
      const response = await api.parties.list();
      return response.data || [];
    },
    enabled: !!authUser?.id,
  });

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setUploadingImage(true);
        const file = {
          uri: result.assets[0].uri,
          type: 'image/jpeg',
          name: 'profile.jpg',
        };
        
        await api.users.uploadProfileImage(file);
        refetch();
        setUploadingImage(false);
        Alert.alert('Success', 'Profile picture updated!');
      }
    } catch (error) {
      setUploadingImage(false);
      Alert.alert('Error', 'Failed to upload image');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.centerContent}>
        <Text style={styles.errorText}>Failed to load profile</Text>
      </View>
    );
  }

  const hostedParties = userParties.filter((p: any) => p.creator_id === authUser?.id);
  const joinedParties = userParties.filter((p: any) => 
    p.participants?.some((participant: any) => participant.user_id === authUser?.id && !participant.is_host)
  );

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
      
      {/* Decorative Background */}
      <View style={styles.decorativeBackground}>
        <View style={[styles.star, { top: 175, left: 572, width: 49, height: 49, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 224, left: 125, width: 49, height: 49, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 345, left: 666, width: 49, height: 49, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 119, left: 235, width: 49, height: 49, transform: [{ rotate: '180deg' }] }]} />
        <View style={[styles.star, { top: 304, left: 228, width: 49, height: 49, transform: [{ rotate: '180deg' }] }]} />
        <View style={[styles.star, { top: 343, left: 536, width: 24, height: 24, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 32, left: 516, width: 24, height: 24, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 13, left: 710, width: 24, height: 24, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 351, left: 876, width: 49, height: 49, transform: [{ rotate: '135deg' }] }]} />
        <View style={[styles.star, { top: 368, left: 455, width: 49, height: 49 }]} />
      </View>

      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>9:41</Text>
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
          <Text style={styles.topBarTitle}>Profile</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/settings')}>
          <Ionicons name="settings-outline" size={20} color="#AAAAAA" />
        </Pressable>
      </View>

      {/* Profile Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Profile Hero Card */}
        <View style={styles.profileHero}>
          {/* Profile Avatar */}
          <Pressable style={styles.avatarContainer} onPress={handlePickImage} disabled={uploadingImage}>
            {user.profile_image_url ? (
              <Image source={{ uri: user.profile_image_url }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarInitials}>{getInitials(user.display_name || user.username)}</Text>
              </View>
            )}
            {uploadingImage && (
              <View style={styles.avatarLoading}>
                <ActivityIndicator size="small" color={Colors.white} />
              </View>
            )}
            <View style={styles.editIcon}>
              <Ionicons name="camera" size={16} color={Colors.primary} />
            </View>
          </Pressable>

          {/* User Info */}
          <Text style={styles.userName}>{user.display_name || user.username}</Text>
          <Text style={styles.userHandle}>@{user.username}</Text>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{hostedParties.length}</Text>
              <Text style={styles.statLabel}>Hosted</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{joinedParties.length}</Text>
              <Text style={styles.statLabel}>Joined</Text>
            </View>
          </View>

          {/* Bio Section */}
          {user.bio && (
            <View style={styles.bioSection}>
              <Text style={styles.bioText}>{user.bio}</Text>
            </View>
          )}

          {/* Edit Profile Button */}
          <Pressable 
            style={styles.editButton}
            onPress={() => router.push('/profile/edit')}
          >
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </Pressable>
        </View>

        {/* Profile Sections */}
        <View style={styles.sectionCard}>
          <Pressable style={styles.sectionItem} onPress={() => router.push('/(tabs)/notifications')}>
            <View style={styles.sectionLeft}>
              <Ionicons name="notifications-outline" size={20} color={Colors.primary} />
              <Text style={styles.sectionText}>Notifications</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#AAAAAA" />
          </Pressable>
          
          <View style={styles.sectionDivider} />
          
          <Pressable style={styles.sectionItem} onPress={() => router.push('/profile/privacy')}>
            <View style={styles.sectionLeft}>
              <Ionicons name="lock-closed-outline" size={20} color={Colors.primary} />
              <Text style={styles.sectionText}>Privacy & Security</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#AAAAAA" />
          </Pressable>
        </View>

        <View style={styles.sectionCard}>
          <Pressable style={styles.sectionItem} onPress={() => router.push('/profile/help')}>
            <View style={styles.sectionLeft}>
              <Ionicons name="help-circle-outline" size={20} color={Colors.primary} />
              <Text style={styles.sectionText}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#AAAAAA" />
          </Pressable>
          
          <View style={styles.sectionDivider} />
          
          <Pressable style={styles.sectionItem} onPress={() => router.push('/profile/about')}>
            <View style={styles.sectionLeft}>
              <Ionicons name="information-circle-outline" size={20} color={Colors.primary} />
              <Text style={styles.sectionText}>About</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#AAAAAA" />
          </Pressable>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navBar}>
          <Pressable style={styles.navItem} onPress={() => router.push('/')}>
            <Ionicons name="home-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Home</Text>
          </Pressable>

          <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)/wishes')}>
            <Ionicons name="gift-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Wishes</Text>
          </Pressable>

          <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)/memories')}>
            <Ionicons name="images-outline" size={20} color={Colors.textSecondary} />
            <Text style={styles.navLabel}>Memories</Text>
          </Pressable>

          <Pressable style={styles.navItem}>
            <Ionicons name="person" size={20} color={Colors.primary} />
            <Text style={[styles.navLabel, { color: Colors.primary }]}>Profile</Text>
          </Pressable>
        </View>

        <Pressable style={styles.createButton} onPress={() => router.push('/call/create')}>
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
  },
  decorativeBackground: {
    position: 'absolute',
    top: 0,
    left: -200,
    right: 0,
    height: 400,
    opacity: 0.5,
    pointerEvents: 'none',
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFB184',
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 12,
    height: 49,
    backgroundColor: Colors.white,
  },
  statusTime: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 14,
    fontWeight: Typography.weights.bold as any,
    color: Colors.dark,
  },
  statusIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.white,
    borderBottomWidth: 0.8,
    borderBottomColor: '#EEEEEE',
  },
  topBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topBarTitle: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 16,
    fontWeight: Typography.weights.bold as any,
    color: Colors.dark,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 11,
    paddingTop: 20,
  },
  profileHero: {
    backgroundColor: Colors.white,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    borderRadius: 20,
    paddingTop: 90,
    paddingBottom: 24,
    paddingHorizontal: 18,
    marginBottom: 20,
    alignItems: 'center',
    position: 'relative',
  },
  avatarContainer: {
    position: 'absolute',
    top: -70,
    alignSelf: 'center',
  },
  avatar: {
    width: 140,
    height: 140,
    borderRadius: 70,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 28,
    elevation: 10,
  },
  avatarPlaceholder: {
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 48,
    fontWeight: Typography.weights.bold as any,
    color: Colors.white,
  },
  avatarLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIcon: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 20,
    fontWeight: Typography.weights.extrabold as any,
    color: Colors.dark,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  userHandle: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 13,
    fontWeight: Typography.weights.normal as any,
    color: '#333333',
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#CCC9C9',
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 20,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#CCC9C9',
  },
  statValue: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 24,
    fontWeight: Typography.weights.bold as any,
    color: Colors.primary,
  },
  statLabel: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 12,
    fontWeight: Typography.weights.normal as any,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  bioSection: {
    marginTop: 16,
    paddingHorizontal: 8,
  },
  bioText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 14,
    fontWeight: Typography.weights.normal as any,
    color: '#333333',
    textAlign: 'center',
    lineHeight: 20,
  },
  editButton: {
    width: '100%',
    height: 55,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 8,
  },
  editButtonText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 16,
    fontWeight: Typography.weights.bold as any,
    color: Colors.white,
  },
  sectionCard: {
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#C7C0C0',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  sectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  sectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionText: {
    fontFamily: Typography.fontFamilies.primary,
    fontSize: 15,
    fontWeight: Typography.weights.medium as any,
    color: Colors.dark,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 8,
  },
  bottomNav: {
    paddingHorizontal: 22,
    paddingBottom: 6,
    backgroundColor: Colors.white,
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
    bottom: 64,
    right: 22,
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
