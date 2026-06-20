import { View, Text, ScrollView, Pressable, StyleSheet, Share, ActivityIndicator, Alert, Platform } from 'react-native';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing } from '@/constants/theme';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { format } from 'date-fns';
import * as Clipboard from 'expo-clipboard';

export default function InviteTemplateScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [copiedCode, setCopiedCode] = useState(false);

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

  const getPartyTypeEmoji = (type: string) => {
    const emojiMap: Record<string, string> = {
      birthday: '🎂',
      anniversary: '💑',
      graduation: '🎓',
      wedding: '💒',
      celebration: '🎊',
      casual: '🎉',
      private: '🥂',
    };
    return emojiMap[type] || '🎊';
  };

  const getPartyTypeLabel = (type: string) => {
    const labelMap: Record<string, string> = {
      birthday: 'Birthday Party',
      anniversary: 'Anniversary Celebration',
      graduation: 'Graduation Party',
      wedding: 'Wedding Celebration',
      celebration: 'Celebration',
      casual: 'Party',
      private: 'Private Event',
    };
    return labelMap[type] || 'Event';
  };

  const copyInviteCode = async () => {
    if (!party) return;
    await Clipboard.setStringAsync(party.invite_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const shareToWhatsApp = async () => {
    if (!party) return;
    const message = `🎉 You're invited to ${party.title}!\n\n${getPartyTypeEmoji(party.party_type)} ${getPartyTypeLabel(party.party_type)}\n\n📅 ${format(new Date(party.scheduled_for), 'PPP')}\n⏰ ${party.scheduled_time}\n\n🔑 Invite Code: ${party.invite_code}\n🔗 ${party.invite_link}\n\nJoin the party on LetzParty app!`;
    
    try {
      await Share.share({
        message,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const shareToSocial = async () => {
    if (!party) return;
    const message = `Join me at ${party.title}! ${getPartyTypeEmoji(party.party_type)}\n\nDate: ${format(new Date(party.scheduled_for), 'PPP')} at ${party.scheduled_time}\nInvite Code: ${party.invite_code}\n\n${party.invite_link}`;
    
    try {
      await Share.share({
        message,
        title: `You're invited to ${party.title}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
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
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Confetti Background */}
      <View style={styles.confettiFrame}>
        {/* Colorful confetti pieces */}
        <View style={[styles.confetti, { top: 30, left: 242, backgroundColor: '#4BC8EF', width: 23, height: 7 }]} />
        <View style={[styles.confetti, { top: 89, left: 177, backgroundColor: '#9AF5FC', width: 20, height: 7 }]} />
        <View style={[styles.confetti, { top: 152, left: 106, backgroundColor: '#03A3F5', width: 24, height: 8 }]} />
        <View style={[styles.confetti, { top: 199, left: 315, backgroundColor: '#9DED1A', width: 18, height: 6 }]} />
        <View style={[styles.confetti, { top: 269, left: 76, backgroundColor: '#FF21FB', width: 22, height: 7 }]} />
        <View style={[styles.confetti, { top: 324, left: 264, backgroundColor: '#FFE600', width: 20, height: 7 }]} />
        <View style={[styles.confetti, { top: 388, left: 145, backgroundColor: '#FF6B35', width: 21, height: 7 }]} />
        <View style={[styles.confetti, { top: 448, left: 303, backgroundColor: '#7B2FBE', width: 19, height: 6 }]} />
        <View style={[styles.confetti, { top: 508, left: 89, backgroundColor: '#4BC8EF', width: 24, height: 7 }]} />
        <View style={[styles.confetti, { top: 565, left: 219, backgroundColor: '#9AF5FC', width: 18, height: 6 }]} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={18} color={Colors.dark} />
        </Pressable>

        {/* Invite Card */}
        <View style={styles.inviteCard}>
          {/* Header */}
          <View style={styles.inviteHeader}>
            <Text style={styles.inviteTitle}>You're Invited to</Text>
          </View>

          {/* Party Name */}
          <View style={styles.partyNameSection}>
            <Text style={styles.partyName}>{party.title}</Text>
          </View>

          {/* Event Type Badge */}
          <View style={styles.eventTypeBadge}>
            <Text style={styles.eventTypeText}>
              {getPartyTypeEmoji(party.party_type)} {getPartyTypeLabel(party.party_type)} {getPartyTypeEmoji(party.party_type)}
            </Text>
          </View>

          {/* Party Details */}
          <View style={styles.detailsSection}>
            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
              <Text style={styles.detailText}>
                {format(new Date(party.scheduled_for), 'EEEE, MMMM d, yyyy')}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={20} color={Colors.primary} />
              <Text style={styles.detailText}>{party.scheduled_time}</Text>
            </View>

            {party.host_name && (
              <View style={styles.detailRow}>
                <Ionicons name="person-outline" size={20} color={Colors.primary} />
                <Text style={styles.detailText}>Hosted by {party.host_name}</Text>
              </View>
            )}

            {party.description && (
              <View style={styles.descriptionBox}>
                <Text style={styles.descriptionText}>{party.description}</Text>
              </View>
            )}
          </View>

          {/* Invite Code Section */}
          <View style={styles.inviteCodeSection}>
            <Text style={styles.inviteCodeLabel}>Invite Code :</Text>
            <Pressable style={styles.codeBox} onPress={copyInviteCode}>
              <Text style={styles.codeText}>{party.invite_code}</Text>
              <Ionicons 
                name={copiedCode ? "checkmark-circle" : "copy-outline"} 
                size={20} 
                color={copiedCode ? "#4CAF50" : Colors.primary} 
              />
            </Pressable>
            {copiedCode && (
              <Text style={styles.copiedText}>Copied!</Text>
            )}
          </View>

          {/* Share Section */}
          <View style={styles.shareSection}>
            <Text style={styles.shareLabelNew}>Share</Text>
            <View style={styles.shareButtons}>
              <Pressable style={styles.shareBtn} onPress={shareToWhatsApp}>
                <View style={[styles.shareIconCircle, { backgroundColor: '#25D366' }]}>
                  <Ionicons name="logo-whatsapp" size={24} color={Colors.white} />
                </View>
                <Text style={styles.shareBtnLabel}>WhatsApp</Text>
              </Pressable>

              <Pressable style={styles.shareBtn} onPress={shareToSocial}>
                <View style={[styles.shareIconCircle, { backgroundColor: '#1DA1F2' }]}>
                  <Ionicons name="share-social" size={20} color={Colors.white} />
                </View>
                <Text style={styles.shareBtnLabel}>Share</Text>
              </Pressable>

              <Pressable style={styles.shareBtn} onPress={copyInviteCode}>
                <View style={[styles.shareIconCircle, { backgroundColor: Colors.primary }]}>
                  <Ionicons name="link" size={20} color={Colors.white} />
                </View>
                <Text style={styles.shareBtnLabel}>Copy Link</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Join Button */}
        <Pressable 
          style={styles.joinButton}
          onPress={() => router.push(`/party/lobby?partyId=${id}` as any)}
        >
          <Text style={styles.joinButtonText}>Join Party Now</Text>
          <Ionicons name="arrow-forward" size={20} color={Colors.white} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFEADC',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  confettiFrame: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none',
  },
  confetti: {
    position: 'absolute',
    borderRadius: 2,
    opacity: 0.8,
    transform: [{ rotate: '15deg' }],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Colors.white,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inviteCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: Spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    marginTop: 20,
  },
  inviteHeader: {
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  inviteTitle: {
    fontSize: 18,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  partyNameSection: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  partyName: {
    fontSize: 32,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.dark,
    textAlign: 'center',
    lineHeight: 40,
  },
  eventTypeBadge: {
    alignSelf: 'center',
    backgroundColor: '#FFF3EB',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.primary,
    marginBottom: Spacing.xl,
  },
  eventTypeText: {
    fontSize: 16,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.primary,
  },
  detailsSection: {
    marginBottom: Spacing.xl,
    gap: Spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  detailText: {
    fontSize: 15,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.dark,
    flex: 1,
  },
  descriptionBox: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
  },
  descriptionText: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  inviteCodeSection: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#EEEEEE',
  },
  inviteCodeLabel: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#FFF3EB',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  codeText: {
    fontSize: 24,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.primary,
    letterSpacing: 2,
  },
  copiedText: {
    fontSize: 12,
    fontFamily: Typography.fontFamily.regular,
    color: '#4CAF50',
    marginTop: Spacing.xs,
  },
  shareSection: {
    alignItems: 'center',
  },
  shareLabelNew: {
    fontSize: 16,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.dark,
    marginBottom: Spacing.md,
  },
  shareButtons: {
    flexDirection: 'row',
    gap: Spacing.lg,
    justifyContent: 'center',
  },
  shareBtn: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  shareIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  shareBtnLabel: {
    fontSize: 12,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    borderRadius: 16,
    marginTop: Spacing.xl,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  joinButtonText: {
    fontSize: 18,
    fontFamily: Typography.fontFamily.bold,
    color: Colors.white,
  },
  errorText: {
    fontSize: 16,
    fontFamily: Typography.fontFamily.regular,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  backButton: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: 8,
  },
  backButtonText: {
    fontSize: 14,
    fontFamily: Typography.fontFamily.semiBold,
    color: Colors.white,
  },
});
