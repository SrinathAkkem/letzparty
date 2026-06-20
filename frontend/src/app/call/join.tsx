import { View, Text, ScrollView, Pressable, StyleSheet, Share, Image, ActivityIndicator, Alert } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { format } from 'date-fns';

export default function JoinPartyScreen() {
  const router = useRouter();
  const { partyId } = useLocalSearchParams<{ partyId: string }>();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const { data: party, isLoading } = useQuery({
    queryKey: ['party', partyId],
    queryFn: async () => {
      if (!partyId) throw new Error('Party ID required');
      const response = await api.parties.get(partyId);
      return response.data;
    },
    enabled: !!partyId,
  });

  const { data: upcomingParties } = useQuery({
    queryKey: ['parties', 'scheduled'],
    queryFn: async () => {
      const response = await api.parties.list('scheduled');
      return response.data;
    },
  });

  const copyToClipboard = async (text: string, type: 'link' | 'code') => {
    await Clipboard.setStringAsync(text);
    if (type === 'link') {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const shareInvite = async () => {
    if (!party) return;
    try {
      await Share.share({
        message: `Join my party! ${party.invite_link}\nCode: ${party.invite_code}`,
      });
    } catch (error) {
      console.error(error);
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
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Decorative Background */}
      <View style={styles.decorativeBackground}>
        <View style={[styles.star, { top: 13, right: 147, width: 25.9, height: 25.9 }]} />
        <View style={[styles.star, { top: 222, left: 133, width: 51.8, height: 51.8 }]} />
        <View style={[styles.star, { top: 120, left: 249, width: 51.8, height: 51.8, transform: [{ rotate: '180deg' }] }]} />
        <View style={[styles.star, { bottom: 263, right: 6, width: 51.8, height: 51.8 }]} />
        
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
      
      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTime}>9:41</Text>
      </View>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Success Banner */}
        <View style={styles.successBanner}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={22} color={Colors.white} />
          </View>
          <View style={styles.successText}>
            <Text style={styles.successTitle}>Payment Successful!</Text>
            <Text style={styles.successSubtitle}>₹19 paid · Party activated</Text>
          </View>
        </View>
        
        {/* Party Card */}
        <View style={styles.partyCard}>
          <Image
            source={
              party.cover_image_url 
                ? { uri: party.cover_image_url }
                : require('@/assets/images/party-card-priya.png')
            }
            style={styles.partyImagePlaceholder}
            resizeMode="cover"
          />
          <View style={styles.partyInfo}>
            <Text style={styles.partyTitle}>{party.title}</Text>
            <Text style={styles.partySubtitle}>{party.party_type} · {party.is_paid ? 'Activated' : 'Pending'}</Text>
          </View>
          
          <View style={styles.partyDivider} />
          
          <View style={styles.partyDetails}>
            <View style={styles.partyDetailItem}>
              <Ionicons name="calendar-outline" size={14} color="#AAAAAA" />
              <Text style={styles.partyDetailText}>{format(new Date(party.scheduled_for), 'MMM dd, yyyy')}</Text>
            </View>
            
            <View style={styles.partyDetailItem}>
              <Ionicons name="time-outline" size={14} color="#AAAAAA" />
              <Text style={styles.partyDetailText}>{party.scheduled_time}</Text>
            </View>
            
            <View style={styles.partyDetailItem}>
              <Ionicons name="people-outline" size={14} color="#AAAAAA" />
              <Text style={styles.partyDetailText}>{party.min_guests}–{party.max_guests} guests</Text>
            </View>
          </View>
        </View>
        
        {/* Invite Link Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Invite Link</Text>
          <View style={styles.linkBox}>
            <Text style={styles.linkText} numberOfLines={1}>{party.invite_link}</Text>
            <Pressable 
              style={styles.copyButton} 
              onPress={() => copyToClipboard(party.invite_link, 'link')}
            >
              <Ionicons name="copy-outline" size={14} color={Colors.white} />
              <Text style={styles.copyButtonText}> Copy</Text>
            </Pressable>
          </View>
        </View>
        
        {/* Invite Code Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Invite Code</Text>
          <View style={styles.linkBox}>
            <Text style={styles.codeText}>{party.invite_code}</Text>
            <Pressable 
              style={styles.copyButton} 
              onPress={() => copyToClipboard(party.invite_code, 'code')}
            >
              <Ionicons name="copy-outline" size={14} color={Colors.white} />
              <Text style={styles.copyButtonText}> Copy</Text>
            </Pressable>
          </View>
        </View>
        
        {/* Share Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Share with guests</Text>
          <View style={styles.shareRow}>
            <Pressable style={styles.shareButton} onPress={shareInvite}>
              <View style={[styles.shareIcon, { backgroundColor: '#E8F8F0' }]}>
                <Ionicons name="logo-whatsapp" size={20} color="#25D366" />
              </View>
              <Text style={styles.shareLabel}>WhatsApp</Text>
            </Pressable>
            
            <Pressable style={styles.shareButton} onPress={shareInvite}>
              <View style={[styles.shareIcon, { backgroundColor: '#FEF0F8' }]}>
                <Ionicons name="logo-instagram" size={20} color="#E1306C" />
              </View>
              <Text style={styles.shareLabel}>Instagram</Text>
            </Pressable>
            
            <Pressable style={styles.shareButton} onPress={shareInvite}>
              <View style={[styles.shareIcon, { backgroundColor: '#EEF2FF' }]}>
                <Ionicons name="logo-facebook" size={20} color="#1877F2" />
              </View>
              <Text style={styles.shareLabel}>Facebook</Text>
            </Pressable>
            
            <Pressable style={styles.shareButton} onPress={shareInvite}>
              <View style={[styles.shareIcon, { backgroundColor: '#F7F7F7' }]}>
                <Ionicons name="ellipsis-horizontal" size={20} color="#AAAAAA" />
              </View>
              <Text style={styles.shareLabel}>More</Text>
            </Pressable>
          </View>
        </View>
        
        {/* Upcoming Parties Section */}
        {upcomingParties && upcomingParties.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Upcoming Parties</Text>
            
            {upcomingParties.slice(0, 3).map((upcomingParty: any) => (
              <Pressable 
                key={upcomingParty.id} 
                style={styles.upcomingCard}
                onPress={() => router.push(`/call/${upcomingParty.id}`)}
              >
                <View style={[styles.statusDot, { 
                  backgroundColor: upcomingParty.status === 'ongoing' ? '#10B981' : Colors.primary 
                }]} />
                <View style={styles.upcomingInfo}>
                  <Text style={styles.upcomingTitle}>{upcomingParty.title}</Text>
                  <Text style={styles.upcomingDate}>
                    {format(new Date(upcomingParty.scheduled_for), 'MMM dd')} · {upcomingParty.scheduled_time}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={14} color="#AAAAAA" />
              </Pressable>
            ))}
          </View>
        )}
        
        {/* Bottom Spacing */}
        <View style={{ height: 160 }} />
      </ScrollView>
      
      {/* Bottom Button Area */}
      <View style={styles.bottomArea}>
        <Pressable style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Join Party Now </Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.white} />
        </Pressable>
        
        <Pressable style={styles.secondaryButton} onPress={() => router.push('/')}>
          <Text style={styles.secondaryButtonText}>Back to Home</Text>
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
    height: 500,
    opacity: 0.5,
    zIndex: 0,
  },
  star: {
    position: 'absolute',
    backgroundColor: '#FFB184',
    transform: [{ rotate: '45deg' }],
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
  statusBar: {
    height: 37,
    paddingHorizontal: 28.86,
    justifyContent: 'flex-end',
    paddingBottom: 5,
    zIndex: 1,
  },
  statusTime: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 0,
    paddingBottom: 20,
  },
  successBanner: {
    marginHorizontal: 33,
    marginTop: 24,
    marginBottom: 16,
    backgroundColor: '#F0FFF7',
    borderWidth: 0.8,
    borderColor: '#A8E6C8',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 17,
    paddingVertical: 16.8,
  },
  successIcon: {
    width: 45.35,
    height: 44,
    backgroundColor: '#10B981',
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successText: {
    flex: 1,
    marginLeft: 15,
  },
  successTitle: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#065F46',
    marginBottom: 2,
  },
  successSubtitle: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#059669',
  },
  partyCard: {
    marginHorizontal: 33,
    marginBottom: 16,
    backgroundColor: '#F7F7F7',
    borderWidth: 1,
    borderColor: '#AAAAAA',
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 21,
    paddingTop: 11,
  },
  partyImagePlaceholder: {
    width: 83,
    height: 61.3,
    borderRadius: 6.4,
    marginBottom: 10,
  },
  partyInfo: {
    marginBottom: 11,
  },
  partyTitle: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.3,
    marginBottom: 0,
  },
  partySubtitle: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
  partyDivider: {
    height: 1,
    backgroundColor: '#CCCCCC',
    opacity: 0.8,
    marginVertical: 0,
  },
  partyDetails: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  partyDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  partyDetailText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#444444',
  },
  section: {
    marginHorizontal: 33,
    marginBottom: 18,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  linkBox: {
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#AAAAAA',
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    height: 51.6,
    overflow: 'hidden',
  },
  linkText: {
    flex: 1,
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#7A7A7A',
    paddingLeft: 17,
  },
  codeText: {
    flex: 1,
    fontSize: 20,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#7A7A7A',
    paddingLeft: 16,
  },
  copyButton: {
    width: 89.64,
    height: 50,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  copyButtonText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  shareRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 9,
  },
  shareButton: {
    flex: 1,
    backgroundColor: Colors.white,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    borderRadius: 14,
    padding: 12.8,
    alignItems: 'center',
  },
  shareIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  shareLabel: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#7A7A7A',
  },
  upcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    padding: 13.2,
    paddingVertical: 12.8,
    marginBottom: 8,
  },
  statusDot: {
    width: 8.25,
    height: 8,
    borderRadius: 4,
    marginRight: 7.4,
  },
  upcomingInfo: {
    flex: 1,
  },
  upcomingTitle: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 1,
  },
  upcomingDate: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
  bottomArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 143,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingHorizontal: 25,
    paddingTop: 26,
    gap: 8,
  },
  primaryButton: {
    width: 352.52,
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  primaryButtonText: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  secondaryButton: {
    width: 352.52,
    height: 52,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 8,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.primary,
  },
});
