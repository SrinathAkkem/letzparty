import { View, Text, ScrollView, Pressable, TextInput, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import * as Clipboard from 'expo-clipboard';
import { format } from 'date-fns';

export default function PartyLobbyScreen() {
  const router = useRouter();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [activeBox, setActiveBox] = useState(0);
  const [link, setLink] = useState('');
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const { data: invites, isLoading: invitesLoading } = useQuery({
    queryKey: ['invites'],
    queryFn: async () => {
      const response = await api.parties.getInvites();
      return response.data;
    },
  });

  const joinByCodeMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await api.parties.getByCode(code);
      return response.data;
    },
    onSuccess: (party) => {
      router.push(`/call/${party.id}`);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.detail || 'Party not found');
    },
  });

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;
    
    const newCode = [...code];
    newCode[index] = value.toUpperCase();
    setCode(newCode);

    if (value && index < 5) {
      setActiveBox(index + 1);
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !code[index] && index > 0) {
      setActiveBox(index - 1);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text) {
        setLink(text);
        const codeMatch = text.match(/[A-Z0-9]{6}/);
        if (codeMatch) {
          const pastedCode = codeMatch[0].split('');
          setCode(pastedCode);
        }
      }
    } catch (error) {
      console.error('Failed to paste:', error);
    }
  };

  const handleJoinParty = () => {
    const partyCode = code.join('');
    if (partyCode.length === 6) {
      joinByCodeMutation.mutate(partyCode);
    } else {
      Alert.alert('Invalid Code', 'Please enter a valid 6-character party code');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Decorative background */}
      <View style={styles.decorativeBackground}>
        {/* Stars and sparkles */}
        <View style={[styles.star, { top: 40, right: 80, width: 20, height: 20 }]} />
        <View style={[styles.star, { top: 120, left: 60, width: 40, height: 40 }]} />
        <View style={[styles.star, { top: 200, right: 40, width: 30, height: 30 }]} />
        <View style={[styles.sparkle, { top: 80, left: 40 }]} />
        <View style={[styles.sparkle, { top: 160, right: 120 }]} />
        <View style={[styles.sparkle, { top: 240, left: 120 }]} />
      </View>

      {/* Top navigation */}
      <View style={styles.topNav}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={18} color={Colors.dark} />
        </Pressable>
        <View style={styles.navLogo}>
          <View style={styles.logoIcon}>
            <Ionicons name="calendar" size={16} color={Colors.white} />
          </View>
          <View style={styles.logoText}>
            <Text style={styles.logoTextBold}>Letz</Text>
            <Text style={styles.logoTextLight}>Party</Text>
          </View>
        </View>
      </View>

      <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {/* Page heading */}
        <View style={styles.pageHeading}>
          <Text style={styles.title}>Party Lobby</Text>
          <Text style={styles.subtitle}>Enter a code or link to join a party</Text>
        </View>

        {/* Enter section */}
        <View style={styles.enterSection}>
          {/* Enter Party Code label */}
          <View style={styles.enterLabel}>
            <Ionicons name="mail-outline" size={16} color={Colors.primary} />
            <Text style={styles.enterLabelText}> Enter Party Code</Text>
          </View>

          {/* Code boxes */}
          <View style={styles.codeBoxes}>
            {code.map((char, index) => (
              <View
                key={index}
                style={[
                  styles.codeBox,
                  index === activeBox && styles.codeBoxActive,
                  !char && index !== activeBox && styles.codeBoxEmpty,
                  char && styles.codeBoxFilled
                ]}
              >
                {char ? (
                  <Text style={styles.codeChar}>{char}</Text>
                ) : index !== activeBox ? (
                  <View style={styles.codePlaceholder} />
                ) : null}
                <TextInput
                  ref={(ref) => { inputRefs.current[index] = ref; }}
                  style={styles.hiddenInput}
                  value={char}
                  onChangeText={(value) => handleCodeChange(index, value)}
                  onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(index, key)}
                  maxLength={1}
                  autoCapitalize="characters"
                  onFocus={() => setActiveBox(index)}
                />
              </View>
            ))}
          </View>

          {/* Join Party button */}
          <Pressable 
            style={styles.joinButton} 
            onPress={handleJoinParty}
            disabled={joinByCodeMutation.isPending}
          >
            {joinByCodeMutation.isPending ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <>
                <Text style={styles.joinButtonText}>Join Party </Text>
                <Ionicons name="chevron-forward" size={16} color={Colors.white} />
              </>
            )}
          </Pressable>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or paste invite link</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Link input */}
          <View style={styles.linkInputWrap}>
            <View style={styles.linkInputIcon}>
              <Ionicons name="link-outline" size={18} color="#BBBBBB" />
            </View>
            <TextInput
              style={styles.linkInput}
              placeholder="letzparty.app/p/..."
              placeholderTextColor="#757575"
              value={link}
              onChangeText={setLink}
            />
            <Pressable style={styles.pasteButton} onPress={handlePaste}>
              <Ionicons name="clipboard-outline" size={14} color={Colors.primary} />
              <Text style={styles.pasteButtonText}> Paste</Text>
            </Pressable>
          </View>
        </View>

        {/* My Invites section */}
        <View style={styles.invitesSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Invites</Text>
            <Pressable>
              <Text style={styles.seeAllText}>See all</Text>
            </Pressable>
          </View>

          {invitesLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={Colors.primary} />
            </View>
          ) : invites && invites.length > 0 ? (
            invites.slice(0, 3).map((invite: any) => {
              const isToday = new Date(invite.scheduled_for).toDateString() === new Date().toDateString();
              const iconConfig = {
                birthday: { name: 'mail-outline', bg: '#FFF5E9', color: Colors.primary },
                anniversary: { name: 'heart-outline', bg: '#FFF0F5', color: '#E0507A' },
                graduation: { name: 'videocam-outline', bg: '#F0FFF7', color: '#10B981' },
              };
              const config = iconConfig[invite.party_type as keyof typeof iconConfig] || iconConfig.birthday;

              return (
                <Pressable 
                  key={invite.id} 
                  style={styles.inviteCard}
                  onPress={() => router.push(`/call/${invite.id}`)}
                >
                  <View style={[styles.inviteIcon, { backgroundColor: config.bg }]}>
                    <Ionicons name={config.name as any} size={22} color={config.color} />
                  </View>
                  <View style={styles.inviteInfo}>
                    <Text style={styles.inviteName} numberOfLines={1}>
                      {invite.title}
                    </Text>
                    <Text style={styles.inviteDetails}>
                      Hosted by {invite.host_name || 'Host'} · {format(new Date(invite.scheduled_for), 'MMM dd')} {invite.scheduled_time}
                    </Text>
                  </View>
                  {isToday ? (
                    <View style={styles.badgeSoon}>
                      <Text style={styles.badgeSoonText}>Starting Soon</Text>
                    </View>
                  ) : (
                    <View style={styles.badgeLater}>
                      <Text style={styles.badgeLaterText}>{format(new Date(invite.scheduled_for), 'MMM dd')}</Text>
                    </View>
                  )}
                </Pressable>
              );
            })
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No invites yet</Text>
            </View>
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom navigation */}
      <View style={styles.bottomNav}>
        <View style={styles.navBar}>
          <Pressable style={styles.navItem} onPress={() => router.push('/')}>
            <Ionicons name="home-outline" size={22} color="#AAAAAA" />
            <Text style={styles.navText}>Home</Text>
          </Pressable>
          <Pressable style={styles.navItem} onPress={() => router.push('/memories')}>
            <Ionicons name="images-outline" size={22} color="#AAAAAA" />
            <Text style={styles.navText}>memories</Text>
          </Pressable>
          <Pressable style={styles.navItem} onPress={() => router.push('/profile')}>
            <Ionicons name="person-outline" size={22} color="#AAAAAA" />
            <Text style={styles.navText}>Profile</Text>
          </Pressable>
        </View>
        <Pressable 
          style={styles.floatingButton}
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
  decorativeBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    opacity: 0.6,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFB184',
    borderRadius: 2,
    transform: [{ rotate: '45deg' }],
  },
  sparkle: {
    position: 'absolute',
    width: 10,
    height: 10,
  },
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: 40,
    paddingBottom: 12,
  },
  backButton: {
    width: 42,
    height: 42,
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    borderWidth: 0.8,
    borderColor: '#AAAAAA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  logoIcon: {
    width: 28,
    height: 28,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    flexDirection: 'row',
    marginLeft: 8,
  },
  logoTextBold: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.dark,
    letterSpacing: -0.3,
  },
  logoTextLight: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '300',
    color: '#7A7A7A',
    letterSpacing: -0.3,
  },
  scrollBody: {
    flex: 1,
    paddingHorizontal: 24,
  },
  pageHeading: {
    paddingTop: 28,
    paddingBottom: 28,
  },
  title: {
    fontSize: 26,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '800',
    color: Colors.dark,
    letterSpacing: -0.5,
    lineHeight: 31,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    marginTop: 6,
  },
  enterSection: {
    backgroundColor: '#FFF3EE',
    borderRadius: 20,
    borderWidth: 0.8,
    borderColor: '#FFD4BB',
    padding: 25,
    marginBottom: 24,
  },
  enterLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  enterLabelText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.dark,
  },
  codeBoxes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  codeBox: {
    width: 52,
    height: 54,
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 0.8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  codeBoxEmpty: {
    borderColor: '#AAAAAA',
  },
  codeBoxFilled: {
    borderColor: Colors.primary,
  },
  codeBoxActive: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  codeChar: {
    fontSize: 22,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  codePlaceholder: {
    width: 14,
    height: 2.5,
    backgroundColor: '#DDDDDD',
    borderRadius: 2,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 0,
    height: 0,
  },
  joinButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    borderRadius: 14,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
    marginBottom: 14,
  },
  joinButtonText: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    color: Colors.white,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#EEEEEE',
  },
  dividerText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#BBBBBB',
    marginHorizontal: 12,
  },
  linkInputWrap: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 14,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    overflow: 'hidden',
  },
  linkInputIcon: {
    width: 54,
    height: 52,
    backgroundColor: '#F7F7F7',
    borderRightWidth: 0.8,
    borderRightColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkInput: {
    flex: 1,
    paddingHorizontal: 16,
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.dark,
  },
  pasteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    backgroundColor: '#F7F7F7',
    borderLeftWidth: 0.8,
    borderLeftColor: '#EEEEEE',
  },
  pasteButtonText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    color: Colors.primary,
  },
  invitesSection: {
    marginBottom: 24,
  },
  loadingContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.dark,
  },
  seeAllText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    color: Colors.primary,
  },
  inviteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 14,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    padding: 15,
    marginBottom: 12,
  },
  inviteIcon: {
    width: 44,
    height: 44,
    backgroundColor: '#FFF3EE',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inviteInfo: {
    flex: 1,
    marginLeft: 14,
  },
  inviteName: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    color: Colors.dark,
    marginBottom: 4,
  },
  inviteDetails: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
  badgeSoon: {
    backgroundColor: 'rgba(255, 92, 0, 0.08)',
    borderRadius: 8,
    borderWidth: 0.8,
    borderColor: 'rgba(255, 92, 0, 0.15)',
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  badgeSoonText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.primary,
  },
  badgeLater: {
    backgroundColor: '#F7F7F7',
    borderRadius: 8,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  badgeLaterText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#AAAAAA',
  },
  bottomNav: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 3000,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 10,
    paddingHorizontal: 35,
    paddingVertical: 11,
  },
  navItem: {
    alignItems: 'center',
    marginHorizontal: 15,
  },
  navText: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#AAAAAA',
    marginTop: 2,
  },
  floatingButton: {
    width: 63,
    height: 63,
    backgroundColor: Colors.primary,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
});
