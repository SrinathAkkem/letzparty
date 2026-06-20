import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '../../constants/theme';
import { useAuthStore } from '../../store/authStore';

interface SettingsRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress?: () => void;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ icon, iconColor, iconBg, title, subtitle, onPress }) => (
  <Pressable style={styles.settingsRow} onPress={onPress}>
    <View style={[styles.settingsIcon, { backgroundColor: iconBg }]}>
      <Ionicons name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.settingsText}>
      <Text style={styles.settingsTitle}>{title}</Text>
      <Text style={styles.settingsSubtitle}>{subtitle}</Text>
    </View>
    <Ionicons name="chevron-forward" size={16} color={Colors.textSecondary} />
  </Pressable>
);

interface SectionHeaderProps {
  title: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

const SectionDivider: React.FC = () => <View style={styles.sectionDivider} />;

export default function SettingsScreen() {
  const router = useRouter();
  const { logout, user } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: () => {
            logout();
            router.replace('/auth/splash');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={20} color={Colors.text} />
          </Pressable>
          <Text style={styles.topBarTitle}>Settings</Text>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Account Section */}
        <SectionHeader title="Account" />
        <SettingsRow
          icon="person-outline"
          iconColor={Colors.primary}
          iconBg="#fff3ee"
          title="Edit Profile"
          subtitle="Name, photo, display name"
          onPress={() => router.push('/(tabs)/profile')}
        />
        <SettingsRow
          icon="mail-outline"
          iconColor="#4a90d9"
          iconBg="#f0f5ff"
          title="Change Email"
          subtitle={user?.email || 'Not set'}
          onPress={() => Alert.alert('Change Email', 'This feature is coming soon')}
        />
        <SettingsRow
          icon="shield-checkmark-outline"
          iconColor="#10b981"
          iconBg="#f0fff7"
          title="Security"
          subtitle="Password, 2FA, sessions"
          onPress={() => Alert.alert('Security', 'This feature is coming soon')}
        />

        <SectionDivider />

        {/* Your Parties Section */}
        <SectionHeader title="YOUR PARTIES" />
        <SettingsRow
          icon="time-outline"
          iconColor="#bb00ff"
          iconBg="#f9e8ff"
          title="Party History"
          subtitle="parties you attended & hosted"
          onPress={() => router.push('/(tabs)/party-history')}
        />
        <SettingsRow
          icon="images-outline"
          iconColor="#803dff"
          iconBg="#ede4ff"
          title="Memories"
          subtitle="Saved videos and photos"
          onPress={() => router.push('/(tabs)/memories')}
        />

        <SectionDivider />

        {/* Preferences Section */}
        <SectionHeader title="Preferences" />
        <SettingsRow
          icon="notifications-outline"
          iconColor="#e0a020"
          iconBg="#fffbf0"
          title="Notifications"
          subtitle="Alerts, sounds, do not disturb"
          onPress={() => router.push('/(tabs)/notifications')}
        />
        <SettingsRow
          icon="camera-outline"
          iconColor="#e0507a"
          iconBg="#fff0f5"
          title="AR Filter Preferences"
          subtitle="Face tracking, default filters"
          onPress={() => Alert.alert('AR Filter Preferences', 'This feature is coming soon')}
        />
        <SettingsRow
          icon="lock-closed-outline"
          iconColor="#9b7dd4"
          iconBg="#f8f4ff"
          title="Privacy"
          subtitle="Who can see your profile"
          onPress={() => Alert.alert('Privacy', 'This feature is coming soon')}
        />

        <SectionDivider />

        {/* Support Section */}
        <SectionHeader title="Support" />
        <SettingsRow
          icon="help-circle-outline"
          iconColor="#10b981"
          iconBg="#f0fff7"
          title="Help & Support"
          subtitle="FAQ, contact us"
          onPress={() => Alert.alert('Help & Support', 'This feature is coming soon')}
        />

        {/* Version */}
        <Text style={styles.version}>Letz Party v2.0</Text>

        {/* Log Out Button */}
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.white} />
          <Text style={styles.logoutBtnText}>Log Out</Text>
        </Pressable>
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
            <Ionicons name="person" size={24} color={Colors.primary} />
            <Text style={[styles.navLabel, styles.navLabelActive]}>Profile</Text>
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
  sectionHeader: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsText: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  settingsSubtitle: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.textSecondary,
  },
  sectionDivider: {
    height: 1.6,
    backgroundColor: '#f7f7f7',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginVertical: Spacing.md,
  },
  version: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#cccccc',
    textAlign: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    borderRadius: 14,
    gap: Spacing.xs,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
    marginTop: Spacing.md,
  },
  logoutBtnText: {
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
