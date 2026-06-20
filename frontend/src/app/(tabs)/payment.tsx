import { View, Text, ScrollView, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { format } from 'date-fns';

export default function PaymentScreen() {
  const router = useRouter();
  const { partyId } = useLocalSearchParams<{ partyId: string }>();
  const queryClient = useQueryClient();
  const [guestCount, setGuestCount] = useState(25);

  const { data: party, isLoading } = useQuery({
    queryKey: ['party', partyId],
    queryFn: async () => {
      if (!partyId) throw new Error('Party ID required');
      const response = await api.parties.get(partyId);
      setGuestCount(response.data.max_guests || 25);
      return response.data;
    },
    enabled: !!partyId,
  });

  const updatePartyMutation = useMutation({
    mutationFn: async () => {
      if (!partyId) throw new Error('Party ID required');
      await api.parties.update(partyId, { max_guests: guestCount });
    },
  });

  const activatePartyMutation = useMutation({
    mutationFn: async () => {
      if (!partyId) throw new Error('Party ID required');
      await updatePartyMutation.mutateAsync();
      const response = await api.parties.activate(partyId);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['party', partyId] });
      queryClient.invalidateQueries({ queryKey: ['parties'] });
      Alert.alert(
        'Success',
        'Party activated successfully! Share your invite with friends.',
        [
          { text: 'View Invite', onPress: () => router.push(`/party/invite/${partyId}` as any) },
          { text: 'Go Home', onPress: () => router.push('/(tabs)/') },
        ]
      );
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to activate party');
    },
  });

  const incrementGuests = () => setGuestCount(prev => Math.min(100, prev + 1));
  const decrementGuests = () => setGuestCount(prev => Math.max(1, prev - 1));

  const handlePayment = () => {
    activatePartyMutation.mutate();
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
      
      {/* Decorative Background */}
      <View style={styles.decorativeBackground}>
        <View style={[styles.star, { top: 15, right: 140, width: 21.7, height: 21.7 }]} />
        <View style={[styles.star, { top: 226, left: 111, width: 43.35, height: 43.35 }]} />
        <View style={[styles.star, { top: 116, left: 208, width: 43.35, height: 43.35, transform: [{ rotate: '180deg' }] }]} />
        <View style={[styles.star, { bottom: 167, right: 23, width: 43.35, height: 43.35 }]} />
        
        {/* Sparkle lines */}
        <View style={[styles.sparklePlus, { top: 60, left: 133 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
        <View style={[styles.sparklePlus, { top: 237, left: 280 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={20} color="#1A1A1A" />
        </Pressable>
        
        {/* Title */}
        <Text style={styles.title}>Activate Party</Text>
        <Text style={styles.subtitle}>One-time activation fee</Text>
        
        {/* Party Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <Text style={styles.summaryHeaderText}>Party Summary</Text>
          </View>
          
          <View style={styles.summaryContent}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Party Name</Text>
              <Text style={styles.summaryValue}>{party.title}</Text>
            </View>
            
            <View style={styles.summaryDivider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Theme</Text>
              <Text style={styles.summaryValue}>{party.party_type}</Text>
            </View>
            
            <View style={styles.summaryDivider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Date & Time</Text>
              <Text style={styles.summaryValue}>
                {format(new Date(party.scheduled_for), 'dd MMM yyyy')} · {party.scheduled_time}
              </Text>
            </View>
          </View>
          
          {/* Guest Count Section */}
          <View style={styles.guestSection}>
            <View style={styles.guestInfo}>
              <Text style={styles.guestTitle}>Guest Count</Text>
              <Text style={styles.guestSubtitle}>Expected Guests</Text>
            </View>
            
            <View style={styles.guestControls}>
              <Pressable style={styles.stepperButton} onPress={decrementGuests}>
                <Text style={styles.stepperText}>−</Text>
              </Pressable>
              
              <Text style={styles.guestNumber}>{guestCount}</Text>
              
              <Pressable style={styles.stepperButton} onPress={incrementGuests}>
                <Text style={styles.stepperText}>+</Text>
              </Pressable>
            </View>
          </View>
        </View>
        
        {/* Price Block */}
        <View style={styles.priceBlock}>
          <View style={styles.priceHeader}>
            <Text style={styles.priceHeaderText}>Activation fee</Text>
          </View>
          
          <Text style={styles.priceAmount}>₹19</Text>
          <Text style={styles.priceDescription}>One-time activation fee per party</Text>
        </View>
        
        {/* Bottom Spacing */}
        <View style={{ height: 120 }} />
      </ScrollView>
      
      {/* Bottom Button Area */}
      <View style={styles.bottomArea}>
        <Pressable 
          style={styles.payButton}
          onPress={handlePayment}
          disabled={activatePartyMutation.isPending}
        >
          {activatePartyMutation.isPending ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Ionicons name="card-outline" size={18} color={Colors.white} />
              <Text style={styles.payButtonText}> Pay ₹19 & Activate</Text>
            </>
          )}
        </Pressable>
        
        <View style={styles.securityNote}>
          <Ionicons name="lock-closed-outline" size={13} color="#BBBBBB" />
          <Text style={styles.securityText}> Secured payment · 256-bit SSL</Text>
        </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    position: 'absolute',
    top: 0,
    left: 33,
    width: 46.6,
    height: 46.6,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.99,
    borderColor: '#AAAAAA',
    borderRadius: 12.4,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '800',
    color: '#1A1A1A',
    textAlign: 'center',
    marginTop: 44,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 0,
    marginBottom: 40,
  },
  summaryCard: {
    marginHorizontal: 20,
    backgroundColor: Colors.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 34,
  },
  summaryHeader: {
    height: 44,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  summaryHeaderText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 1,
  },
  summaryContent: {
    padding: 6,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderStyle: 'dashed',
    borderRadius: 12,
  },
  summaryLabel: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#000',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'right',
  },
  summaryDivider: {
    height: 0,
  },
  guestSection: {
    marginHorizontal: 6,
    marginBottom: 6,
    padding: 19,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  guestInfo: {
    flex: 1,
  },
  guestTitle: {
    fontSize: 20,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#000',
    marginBottom: 0,
  },
  guestSubtitle: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    marginTop: 0,
  },
  guestControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepperButton: {
    width: 31.2,
    height: 29.6,
    borderWidth: 0.8,
    borderColor: '#8D8D8C',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#020202',
    lineHeight: 16,
  },
  guestNumber: {
    fontSize: 18,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    width: 23,
    textAlign: 'center',
  },
  priceBlock: {
    marginHorizontal: 20,
    backgroundColor: '#FFF3EE',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#AAAAAA',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
    paddingBottom: 16,
  },
  priceHeader: {
    height: 44,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#CCCCCC',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    justifyContent: 'center',
    paddingLeft: 11,
  },
  priceHeaderText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#000',
    lineHeight: 48,
  },
  priceAmount: {
    fontSize: 48,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '800',
    color: Colors.primary,
    textAlign: 'center',
    lineHeight: 48,
    marginTop: 27,
  },
  priceDescription: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#7A7A7A',
    textAlign: 'center',
    marginTop: 16,
  },
  bottomArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingHorizontal: 24.74,
    paddingTop: 24.8,
    alignItems: 'center',
  },
  payButton: {
    width: 352.52,
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  payButtonText: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  securityText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
});
