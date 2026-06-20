import { View, Text, ScrollView, Pressable, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { format } from 'date-fns';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const { data: parties, isLoading } = useQuery({
    queryKey: ['parties'],
    queryFn: async () => {
      const response = await api.parties.list();
      return response.data;
    },
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning 👋';
    if (hour < 18) return 'Good afternoon 👋';
    return 'Good evening 👋';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    }
    
    return format(date, 'MMM dd');
  };

  const liveParties = parties?.filter((p: any) => p.status === 'ongoing') || [];
  const upcomingParties = parties?.filter((p: any) => p.status === 'scheduled') || [];
  const displayParties = [...liveParties, ...upcomingParties].slice(0, 3);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Decorative Background - Sparkles */}
      <View style={styles.decorativeBackground}>
        {/* Stars */}
        <View style={[styles.star, { top: 13, right: 76, width: 25, height: 25 }]} />
        <View style={[styles.star, { top: 223, left: 127, width: 50, height: 50 }]} />
        <View style={[styles.star, { bottom: 173, right: 91, width: 50, height: 50 }]} />
        <View style={[styles.star, { bottom: 156, left: 546, width: 25, height: 25 }]} />
        <View style={[styles.star, { top: 31, left: 526, width: 25, height: 25 }]} />
        <View style={[styles.star, { bottom: 51, right: 8, width: 50, height: 50 }]} />
        
        {/* Sparkle lines */}
        <View style={[styles.sparklePlus, { top: 60, left: 152 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
        <View style={[styles.sparklePlus, { top: 283, right: 182 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.greetings}>
            <Text style={styles.greetingText}>{getGreeting()}</Text>
            <Text style={styles.nameText}>Hey, {user?.username || 'Guest'}!</Text>
          </View>
          
          <Pressable style={styles.alertButton}>
            <Ionicons name="notifications-outline" size={20} color={Colors.textPrimary} />
            <View style={styles.notifDot} />
          </Pressable>
        </View>
        
        {/* Action Cards Row */}
        <View style={styles.actionCardsRow}>
          {/* Create a Party Card */}
          <Pressable 
            style={styles.createCard}
            onPress={() => router.push('/call/create')}
          >
            <Text style={styles.cardTag}>Host a celebration</Text>
            <Text style={styles.cardTitle}>Create a Party</Text>
            <Text style={styles.cardDescription}>Set theme, date & invite guests</Text>
            
            <View style={styles.addButton}>
              <View style={styles.addButtonCircle}>
                <Ionicons name="add" size={20} color={Colors.white} />
              </View>
            </View>
          </Pressable>
          
          {/* Join via Link Card */}
          <Pressable 
            style={styles.joinCard}
            onPress={() => router.push('/party/lobby')}
          >
            <Text style={styles.joinCardTitle}>Join via Link or Code</Text>
            <Text style={styles.joinCardDescription}>Enter invite code or paste a link</Text>
            
            <View style={styles.joinArrow}>
              <Ionicons name="arrow-forward" size={20} color={Colors.primary} />
            </View>
          </Pressable>
        </View>
        
        {/* Your Parties Section */}
        <View style={styles.partiesHeader}>
          <Text style={styles.partiesTitle}>Your Parties</Text>
          <Pressable>
            <Text style={styles.seeAllText}>See all</Text>
          </Pressable>
        </View>
        
        {/* Party List */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : displayParties.length > 0 ? (
          <View style={styles.partiesList}>
            {displayParties.map((party: any) => (
              <Pressable 
                key={party.id} 
                style={styles.partyCard}
                onPress={() => router.push(`/call/${party.id}`)}
              >
                <Image
                  source={
                    party.cover_image_url 
                      ? { uri: party.cover_image_url }
                      : require('@/assets/images/party-1-home.png')
                  }
                  style={styles.partyImage}
                  resizeMode="cover"
                />
                <View style={styles.partyDetails}>
                  <Text style={styles.partyTitle}>{party.title}</Text>
                  <View style={styles.partyMeta}>
                    <Text style={party.status === 'ongoing' ? styles.partyTime : styles.partyTimeUpcoming}>
                      {formatDate(party.scheduled_for)} · {party.scheduled_time}
                    </Text>
                    <Text style={styles.partyGuests}>{party.participant_count} guests</Text>
                  </View>
                  <View style={styles.partyActions}>
                    {party.status === 'ongoing' && (
                      <>
                        <View style={styles.liveBadge}>
                          <Text style={styles.liveText}>● Live</Text>
                        </View>
                        <View style={styles.joinNowBadge}>
                          <Text style={styles.joinNowText}>Join now</Text>
                        </View>
                      </>
                    )}
                    {party.status === 'scheduled' && (
                      <>
                        <View style={styles.upcomingBadge}>
                          <Text style={styles.upcomingText}>● upcoming</Text>
                        </View>
                        <Pressable 
                          style={styles.shareButton}
                          onPress={(e) => {
                            e.stopPropagation();
                            router.push(`/party/invite/${party.id}` as any);
                          }}
                        >
                          <Ionicons name="share-outline" size={16} color={Colors.primary} />
                        </Pressable>
                      </>
                    )}
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No parties yet</Text>
            <Text style={styles.emptySubtext}>Create your first party to get started!</Text>
          </View>
        )}
        
        {/* Bottom spacing for nav bar */}
        <View style={{ height: 100 }} />
      </ScrollView>
      
      {/* Bottom Navigation Bar */}
      <View style={styles.navBar}>
        <Pressable style={styles.navItem}>
          <Ionicons name="home" size={22} color={Colors.primary} />
          <Text style={styles.navLabelActive}>Home</Text>
        </Pressable>
        
        <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)/memories')}>
          <Ionicons name="images-outline" size={22} color="#AAAAAA" />
          <Text style={styles.navLabel}>memories</Text>
        </Pressable>
        
        <Pressable style={styles.navItem} onPress={() => router.push('/(tabs)/profile')}>
          <Ionicons name="person-outline" size={22} color="#AAAAAA" />
          <Text style={styles.navLabel}>Profile</Text>
        </Pressable>
      </View>
      
      {/* Floating Create Button */}
      <Pressable 
        style={styles.floatingButton}
        onPress={() => router.push('/call/create')}
      >
        <Ionicons name="add" size={28} color={Colors.white} />
      </Pressable>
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
    height: 400,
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 21,
    marginBottom: 32,
  },
  greetings: {
    gap: 0,
  },
  greetingText: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    marginBottom: 0,
  },
  nameText: {
    fontSize: 32,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '800',
    color: '#1A1A1A',
    lineHeight: 39,
    letterSpacing: -0.5,
  },
  alertButton: {
    width: 45.6,
    height: 45.6,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#EEEEEE',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 9.8,
    right: 9.6,
    width: 8.6,
    height: 8.6,
    backgroundColor: Colors.primary,
    borderRadius: 4.3,
    borderWidth: 0.8,
    borderColor: Colors.white,
  },
  actionCardsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 40,
  },
  createCard: {
    flex: 1,
    width: 176,
    height: 172,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 13,
    position: 'relative',
  },
  cardTag: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: Colors.white,
    marginBottom: 0,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '800',
    color: Colors.white,
    lineHeight: 20.4,
    marginBottom: 2,
  },
  cardDescription: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: Colors.white,
    lineHeight: 13,
    maxWidth: 135,
  },
  addButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 42,
    height: 42,
  },
  addButtonCircle: {
    width: 42,
    height: 42,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  joinCard: {
    flex: 1,
    width: 176,
    height: 172,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 12,
    padding: 16,
    position: 'relative',
  },
  joinCardTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
    lineHeight: 16,
    maxWidth: 141,
    marginTop: 12,
    marginBottom: 4,
  },
  joinCardDescription: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    lineHeight: 13,
    maxWidth: 141,
  },
  joinArrow: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 42,
    height: 42,
    backgroundColor: 'rgba(255, 92, 0, 0.15)',
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  partiesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 22,
  },
  partiesTitle: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: -0.2,
  },
  seeAllText: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.primary,
  },
  partiesList: {
    paddingHorizontal: 20,
    gap: 18,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyContainer: {
    paddingHorizontal: 20,
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
  partyCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 12,
    overflow: 'hidden',
    height: 113,
  },
  partyImage: {
    width: 130,
    height: 96,
    margin: 8,
    borderRadius: 10,
  },
  partyDetails: {
    flex: 1,
    paddingVertical: 18,
    paddingRight: 15,
    justifyContent: 'space-between',
  },
  partyTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  partyMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  partyTime: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#353535',
  },
  partyTimeUpcoming: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#353535',
  },
  partyGuests: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
  },
  partyActions: {
    flexDirection: 'row',
    gap: 5,
  },
  liveBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 0.8,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  liveText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#10B981',
  },
  joinNowBadge: {
    backgroundColor: 'rgba(255, 92, 0, 0.08)',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 92, 0, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  joinNowText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.primary,
  },
  upcomingBadge: {
    backgroundColor: 'rgba(255, 92, 0, 0.08)',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 92, 0, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  upcomingText: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: Colors.primary,
  },
  shareButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 92, 0, 0.08)',
    borderWidth: 0.8,
    borderColor: 'rgba(255, 92, 0, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
  },
  navBar: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    width: 277,
    height: 63,
    backgroundColor: Colors.white,
    borderRadius: 3000,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 35,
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
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#AAAAAA',
  },
  navLabelActive: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: Colors.primary,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 63.24,
    height: 63.24,
    backgroundColor: Colors.primary,
    borderRadius: 31.62,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
});
