import { View, Text, ScrollView, Pressable, TextInput, Image, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';

const occasionTypes = ['birthday', 'anniversary', 'graduation'];

export default function CreatePartyScreen() {
  const router = useRouter();
  const [partyName, setPartyName] = useState('');
  const [description, setDescription] = useState('');
  const [hostingOption, setHostingOption] = useState<'me' | 'someone'>('me');
  const [hostName, setHostName] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedTime, setSelectedTime] = useState('8:00 PM');
  const [quickDate, setQuickDate] = useState<'tonight' | 'tomorrow' | 'weekend' | null>(null);
  const [selectedOccasion, setSelectedOccasion] = useState(0);
  const [coverImage, setCoverImage] = useState<any>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const uploadImageMutation = useMutation({
    mutationFn: async (file: any) => {
      const response = await api.parties.uploadCover(file);
      return response.data.url;
    },
  });

  const createPartyMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await api.parties.create(data);
      return response.data;
    },
    onSuccess: (data) => {
      router.push({
        pathname: '/(tabs)/payment',
        params: { partyId: data.id },
      });
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.detail || 'Failed to create party');
    },
  });

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'We need camera roll permissions to upload images');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: 'images',
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const image = result.assets[0];
      setCoverImage(image);
      
      setIsUploadingImage(true);
      try {
        const url = await uploadImageMutation.mutateAsync({
          uri: image.uri,
          type: `image/${image.uri.split('.').pop()}`,
          name: `cover_${Date.now()}.${image.uri.split('.').pop()}`,
        });
        setCoverImage({ ...image, uploadedUrl: url });
      } catch (error) {
        Alert.alert('Error', 'Failed to upload image');
        setCoverImage(null);
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  const handleContinue = () => {
    if (!partyName.trim()) {
      Alert.alert('Required', 'Please enter a party name');
      return;
    }

    if (hostingOption === 'someone' && !hostName.trim()) {
      Alert.alert('Required', 'Please enter host name');
      return;
    }

    const partyData = {
      title: partyName,
      description: description || undefined,
      party_type: occasionTypes[selectedOccasion],
      occasion: partyName,
      host_name: hostingOption === 'someone' ? hostName : undefined,
      cover_image_url: coverImage?.uploadedUrl || undefined,
      scheduled_for: selectedDate.toISOString(),
      scheduled_time: selectedTime,
      min_guests: 2,
      max_guests: 25,
    };

    createPartyMutation.mutate(partyData);
  };

  const formatDateDisplay = (date: Date) => {
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      
      {/* Decorative Background */}
      <View style={styles.decorativeBackground}>
        <View style={[styles.star, { top: 9, right: 54, width: 32.5, height: 32.5 }]} />
        <View style={[styles.star, { top: 215, left: 166, width: 65, height: 65 }]} />
        <View style={[styles.star, { top: 127, left: 312, width: 65, height: 65, transform: [{ rotate: '180deg' }] }]} />
        <View style={[styles.star, { bottom: 268, right: 9, width: 65, height: 65 }]} />
        
        {/* Sparkle lines */}
        <View style={[styles.sparklePlus, { top: 60, left: 199 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
        <View style={[styles.sparklePlus, { top: 237, left: 419 }]}>
          <View style={styles.sparkleVertical} />
          <View style={styles.sparkleHorizontal} />
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Status Bar Area */}
        <View style={styles.statusBar}>
          <Text style={styles.statusTime}>9:41</Text>
        </View>
        
        {/* Back Button */}
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={18} color="#1A1A1A" />
        </Pressable>
        
        {/* Title */}
        <Text style={styles.title}>Create a Party</Text>
        
        {/* Party Details Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Party Name <Text style={styles.required}>*</Text>
          </Text>
          
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={18} color="#BBBBBB" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              value={partyName}
              onChangeText={setPartyName}
              placeholder="Enter party name"
              placeholderTextColor="#BBBBBB"
            />
          </View>
          
          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>Description</Text>
          
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, { paddingLeft: 27 }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter description"
              placeholderTextColor="#BBBBBB"
            />
          </View>
          
          {/* Upload Cover Photo */}
          <Pressable style={styles.uploadArea} onPress={pickImage} disabled={isUploadingImage}>
            {isUploadingImage ? (
              <ActivityIndicator size="large" color={Colors.primary} />
            ) : coverImage ? (
              <>
                <Image source={{ uri: coverImage.uri }} style={styles.coverPreview} />
                <Text style={styles.uploadTitle}>Tap to change</Text>
              </>
            ) : (
              <>
                <Ionicons name="image-outline" size={40} color="#000" />
                <Text style={styles.uploadTitle}>Upload the Cover Photo</Text>
                <Text style={styles.uploadSubtitle}>Add picture for your invitation(max 5 MB)</Text>
              </>
            )}
          </Pressable>
        </View>
        
        {/* Who is Hosting Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Who is Hosting <Text style={styles.required}>*</Text>
          </Text>
          
          <View style={styles.toggleContainer}>
            <Pressable
              style={[
                styles.toggleOption,
                hostingOption === 'me' && styles.toggleOptionInactive,
              ]}
              onPress={() => setHostingOption('me')}
            >
              <Text style={[
                styles.toggleText,
                hostingOption === 'me' && styles.toggleTextInactive,
              ]}>
                Me
              </Text>
            </Pressable>
            
            <Pressable
              style={[
                styles.toggleOption,
                hostingOption === 'someone' && styles.toggleOptionActive,
              ]}
              onPress={() => setHostingOption('someone')}
            >
              <Text style={[
                styles.toggleText,
                hostingOption === 'someone' && styles.toggleTextActive,
              ]}>
                Someone Else
              </Text>
            </Pressable>
          </View>
          
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, { paddingLeft: 27 }]}
              value={hostName}
              onChangeText={setHostName}
              placeholder="Host name "
              placeholderTextColor="#615D5D"
            />
          </View>
          
          <Text style={styles.hostNote}>The host can manage teh guests.*</Text>
        </View>
        
        {/* Schedule Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>
            Schedule Your Momnet <Text style={styles.required}>*</Text>
          </Text>
          
          <View style={styles.dateTimeRow}>
            <Pressable style={styles.dateInput}>
              <Ionicons name="calendar-outline" size={24} color="#000" />
              <Text style={styles.dateTimeText}>{formatDateDisplay(selectedDate)}</Text>
            </Pressable>
            
            <Pressable style={styles.dateInput}>
              <Ionicons name="time-outline" size={24} color="#000" />
              <Text style={styles.dateTimeText}>{selectedTime}</Text>
            </Pressable>
          </View>
          
          <View style={styles.quickDateRow}>
            <Pressable
              style={[
                styles.quickDateButton,
                quickDate === 'tonight' && styles.quickDateButtonActive,
              ]}
              onPress={() => {
                const today = new Date();
                today.setHours(20, 0, 0, 0);
                setSelectedDate(today);
                setSelectedTime('8:00 PM');
                setQuickDate('tonight');
              }}
            >
              <Text style={[
                styles.quickDateText,
                quickDate === 'tonight' && styles.quickDateTextActive,
              ]}>
                Tonight
              </Text>
            </Pressable>
            
            <Pressable
              style={[
                styles.quickDateButton,
                quickDate === 'tomorrow' && styles.quickDateButtonActive,
              ]}
              onPress={() => {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                tomorrow.setHours(20, 0, 0, 0);
                setSelectedDate(tomorrow);
                setSelectedTime('8:00 PM');
                setQuickDate('tomorrow');
              }}
            >
              <Text style={[
                styles.quickDateText,
                quickDate === 'tomorrow' && styles.quickDateTextActive,
              ]}>
                Tomorrow
              </Text>
            </Pressable>
            
            <Pressable
              style={[
                styles.quickDateButton,
                quickDate === 'weekend' && styles.quickDateButtonActive,
              ]}
              onPress={() => {
                const weekend = new Date();
                const daysUntilSaturday = (6 - weekend.getDay() + 7) % 7 || 7;
                weekend.setDate(weekend.getDate() + daysUntilSaturday);
                weekend.setHours(20, 0, 0, 0);
                setSelectedDate(weekend);
                setSelectedTime('8:00 PM');
                setQuickDate('weekend');
              }}
            >
              <Text style={[
                styles.quickDateText,
                quickDate === 'weekend' && styles.quickDateTextActive,
              ]}>
                This Weekend
              </Text>
            </Pressable>
          </View>
        </View>
        
        {/* Choose Occasion Section */}
        <View style={styles.occasionSection}>
          <Text style={styles.occasionLabel}>
            Choose Occasion <Text style={styles.required}>*</Text>
          </Text>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.occasionScroll}>
            <Pressable
              style={[styles.occasionCard, selectedOccasion === 0 && styles.occasionCardSelected]}
              onPress={() => setSelectedOccasion(0)}
            >
              <Image source={require('@/assets/images/occasion-1.png')} style={styles.occasionImage} />
            </Pressable>
            
            <Pressable
              style={[styles.occasionCard, selectedOccasion === 1 && styles.occasionCardSelected]}
              onPress={() => setSelectedOccasion(1)}
            >
              <Image source={require('@/assets/images/occasion-2.png')} style={styles.occasionImage} />
            </Pressable>
            
            <Pressable
              style={[styles.occasionCard, selectedOccasion === 2 && styles.occasionCardSelected]}
              onPress={() => setSelectedOccasion(2)}
            >
              <Image source={require('@/assets/images/occasion-3.png')} style={styles.occasionImage} />
            </Pressable>
          </ScrollView>
        </View>
        
        {/* Bottom Spacing */}
        <View style={{ height: 150 }} />
      </ScrollView>
      
      {/* Bottom Button Area */}
      <View style={styles.bottomArea}>
        <Pressable 
          style={styles.continueButton}
          onPress={handleContinue}
          disabled={createPartyMutation.isPending}
        >
          {createPartyMutation.isPending ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <Text style={styles.continueButtonText}>Continue to Payment </Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.white} />
            </>
          )}
        </Pressable>
        <Text style={styles.feeText}>Next: ₹19 one-time activation fee</Text>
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
    paddingTop: 0,
    paddingBottom: 20,
  },
  statusBar: {
    height: 36.8,
    paddingHorizontal: 28.86,
    justifyContent: 'flex-end',
    paddingBottom: 5,
  },
  statusTime: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  backButton: {
    position: 'absolute',
    top: 27,
    right: 20,
    width: 43,
    height: 42.4,
    backgroundColor: '#F7F7F7',
    borderWidth: 0.8,
    borderColor: '#AAAAAA',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 34,
    lineHeight: 28.8,
    letterSpacing: -0.5,
  },
  section: {
    marginHorizontal: 21,
    marginBottom: 14,
    backgroundColor: '#FFE9DD',
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#AAAAAA',
    padding: 21,
    paddingBottom: 16,
  },
  sectionLabel: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 6,
  },
  required: {
    color: Colors.primary,
    fontWeight: '600',
  },
  inputWrapper: {
    backgroundColor: Colors.white,
    borderRadius: 22,
    borderWidth: 0.8,
    borderColor: '#CCCCCC',
    height: 53.6,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputIcon: {
    marginLeft: 10,
    marginRight: 7,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#000',
    paddingRight: 16,
  },
  uploadArea: {
    borderWidth: 1,
    borderColor: '#555151',
    borderStyle: 'dashed',
    borderRadius: 22,
    height: 110,
    marginTop: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPreview: {
    width: '100%',
    height: '100%',
    borderRadius: 21,
    position: 'absolute',
  },
  uploadTitle: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#000',
    marginTop: 5,
  },
  uploadSubtitle: {
    fontSize: 10,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#776677',
    marginTop: 5,
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 3,
    marginBottom: 16,
  },
  toggleOption: {
    flex: 1,
    height: 40,
    backgroundColor: Colors.white,
    borderRadius: 18,
    borderWidth: 0.8,
    borderColor: '#CCCCCC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleOptionInactive: {
    backgroundColor: Colors.white,
    borderColor: '#CCCCCC',
  },
  toggleOptionActive: {
    backgroundColor: '#E7F1FE',
    borderWidth: 1,
    borderColor: '#AAAAAA',
    shadowColor: '#1A1A1A',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 5,
  },
  toggleText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#615D5D',
  },
  toggleTextInactive: {
    color: '#615D5D',
  },
  toggleTextActive: {
    color: '#000',
  },
  hostNote: {
    fontSize: 11,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '500',
    color: '#615D5D',
    marginTop: 5,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 12,
  },
  dateInput: {
    flex: 1,
    height: 40,
    backgroundColor: Colors.white,
    borderRadius: 18,
    borderWidth: 0.8,
    borderColor: '#CCCCCC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 7,
  },
  dateTimeText: {
    fontSize: 14,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#000',
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 0,
  },
  quickDateButton: {
    height: 24,
    paddingHorizontal: 16,
    backgroundColor: '#E6E6E6',
    borderRadius: 25.06,
    borderWidth: 0.3,
    borderColor: '#CCCCCC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickDateButtonActive: {
    backgroundColor: '#FE840E',
    borderWidth: 0,
  },
  quickDateText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#615D5D',
    lineHeight: 23.8,
  },
  quickDateTextActive: {
    color: Colors.white,
  },
  occasionSection: {
    marginTop: 12,
    marginLeft: 15,
  },
  occasionLabel: {
    fontSize: 13,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
    marginLeft: 6,
  },
  occasionScroll: {
    marginLeft: 0,
  },
  occasionCard: {
    width: 123,
    height: 123,
    marginRight: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    overflow: 'hidden',
  },
  occasionCardSelected: {
    borderColor: Colors.primary,
    borderWidth: 1,
    shadowColor: '#1A1A1A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  occasionImage: {
    width: '100%',
    height: '100%',
  },
  bottomArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 127.2,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    paddingHorizontal: 24.74,
    paddingTop: 16.8,
    alignItems: 'center',
  },
  continueButton: {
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
  continueButtonText: {
    fontSize: 15,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '600',
    color: Colors.white,
  },
  feeText: {
    fontSize: 12,
    fontFamily: Typography.fontFamilies.primary,
    fontWeight: '400',
    color: '#AAAAAA',
    marginTop: 9,
  },
});
