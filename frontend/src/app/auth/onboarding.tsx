import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Colors } from '@/constants/theme';

// Decorative star component
const Star = ({ size, x, y, opacity = 1 }: { size: number; x: number; y: number; opacity?: number }) => (
  <View
    style={{
      position: 'absolute',
      width: size,
      height: size,
      left: x,
      top: y,
      opacity,
    }}
  >
    <View
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: Colors.white,
        transform: [{ rotate: '45deg' }],
      }}
    />
  </View>
);

// Step indicator dots
const StepIndicator = ({ currentStep = 1 }: { currentStep?: number }) => (
  <View
    style={{
      position: 'absolute',
      top: 529,
      left: 177,
      flexDirection: 'row',
      gap: 6,
      zIndex: 10,
    }}
  >
    {/* Step 1 - Done */}
    <View
      style={{
        width: 6,
        height: 6,
        backgroundColor: Colors.primary,
        borderRadius: 3,
      }}
    />
    {/* Step 2 - Active */}
    <View
      style={{
        width: 20,
        height: 6,
        backgroundColor: Colors.primary,
        borderRadius: 3,
      }}
    />
    {/* Step 3 - Inactive */}
    <View
      style={{
        width: 6,
        height: 6,
        backgroundColor: '#AAAAAA',
        borderRadius: 3,
      }}
    />
  </View>
);

export default function OnboardingScreen() {
  const router = useRouter();
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  const handleLogin = () => {
    router.push('/auth/login');
  };

  const handleExplore = () => {
    router.push('/(tabs)');
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Background Gradient */}
      <LinearGradient
        colors={['rgba(255, 193, 158, 1)', 'rgba(255, 220, 220, 1)']}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ flex: 1 }}
      >
        <View style={{ flex: 1, position: 'relative', width: 402, height: 874, alignSelf: 'center' }}>
          {/* Decorative floating stars and sparkles */}
          <View style={{ position: 'absolute', top: 0, left: 0, width: 397, height: 545, opacity: 0.8 }}>
            {/* Large stars */}
            <Star size={22.23} x={146.38} y={69.56} />
            <Star size={15.44} x={15.81} y={95.92} opacity={1} />
            <Star size={30.88} x={260.09} y={443.17} opacity={1} />
            <Star size={30.88} x={352.09} y={124.06} opacity={1} />
            <Star size={30.88} x={115.09} y={408.03} opacity={1} />
            <Star size={15.44} x={345.81} y={206.36} opacity={1} />
            <Star size={15.44} x={34.28} y={218.45} opacity={1} />
            <Star size={30.88} x={358.09} y={-8.61} opacity={1} />
            <Star size={30.88} x={55.09} y={520.62} opacity={1} />
            <Star size={30.88} x={374.56} y={257.06} opacity={1} />

            {/* Small decorative dots/sparkles (simplified representation) */}
            <View style={{ position: 'absolute', width: 8.89, height: 7.27, left: 26.68, top: 474.05, backgroundColor: 'rgba(255, 180, 80, 0.5)', borderRadius: 4, opacity: 0.7 }} />
            <View style={{ position: 'absolute', width: 7.9, height: 5.45, left: 15.82, top: 25.34, backgroundColor: 'rgba(255, 140, 60, 0.6)', borderRadius: 4, opacity: 0.6 }} />
            <View style={{ position: 'absolute', width: 11.85, height: 9.08, left: 142.22, top: -12.81, backgroundColor: 'rgba(255, 100, 30, 0.4)', borderRadius: 4, opacity: 0.5 }} />
            <View style={{ position: 'absolute', width: 5.93, height: 5.45, left: 191.6, top: 502.21, backgroundColor: 'rgba(255, 200, 100, 0.5)', borderRadius: 3, opacity: 0.6 }} />
            <View style={{ position: 'absolute', width: 8.89, height: 7.27, left: 329.86, top: 438.63, backgroundColor: 'rgba(255, 140, 60, 0.4)', borderRadius: 4, opacity: 0.5 }} />
            <View style={{ position: 'absolute', width: 5.93, height: 5.45, left: 319.99, top: 7.17, backgroundColor: 'rgba(255, 120, 40, 0.5)', borderRadius: 3, opacity: 0.6 }} />
            <View style={{ position: 'absolute', width: 6.91, height: 5.45, left: 0.02, top: 249.69, backgroundColor: 'rgba(255, 200, 100, 0.4)', borderRadius: 3, opacity: 0.5 }} />
            <View style={{ position: 'absolute', width: 9.88, height: 7.27, left: 387.14, top: 222.44, backgroundColor: 'rgba(255, 140, 60, 0.35)', borderRadius: 4, opacity: 0.5 }} />
          </View>

          {/* Party Images */}
          <Image
            source={require('@/assets/images/onboarding-party-3-306cdf.png')}
            style={{
              position: 'absolute',
              left: 25,
              top: 107,
              width: 189.81,
              height: 192.66,
              borderRadius: 23.9,
            }}
            resizeMode="cover"
          />
          <Image
            source={require('@/assets/images/onboarding-party-2-6e0d2f.png')}
            style={{
              position: 'absolute',
              left: 122,
              top: 268.51,
              width: 194,
              height: 193,
              borderRadius: 19.8,
            }}
            resizeMode="cover"
          />
          <Image
            source={require('@/assets/images/onboarding-party-1-2e6501.png')}
            style={{
              position: 'absolute',
              left: 225.74,
              top: 171.6,
              width: 143.26,
              height: 142.8,
              borderRadius: 19.8,
            }}
            resizeMode="cover"
          />

          {/* Step indicators */}
          <StepIndicator currentStep={2} />

          {/* Bottom content card */}
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: 402,
              height: 329,
              backgroundColor: Colors.white,
              borderTopLeftRadius: 40,
              borderTopRightRadius: 40,
              paddingTop: 14,
            }}
          >
            {/* Welcome text and branding */}
            <View style={{ alignItems: 'center', paddingHorizontal: 41 }}>
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 13,
                  lineHeight: 13 * 1.5,
                  letterSpacing: 0.2,
                  color: Colors.black,
                  marginBottom: 12,
                }}
              >
                Welcome to
              </Text>

              <View style={{ flexDirection: 'row', marginBottom: 18 }}>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '800',
                    fontSize: 22,
                    lineHeight: 22,
                    letterSpacing: -0.5,
                    color: '#1A1A1A',
                  }}
                >
                  Letz
                </Text>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '300',
                    fontSize: 22,
                    lineHeight: 22,
                    letterSpacing: -0.5,
                    color: '#6A6767',
                  }}
                >
                  Party
                </Text>
              </View>

              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 15,
                  lineHeight: 15 * 1.33,
                  letterSpacing: 0.2,
                  textAlign: 'center',
                  color: '#AAAAAA',
                  marginBottom: 44,
                }}
              >
                The best way to host, join & celebrate parties together — anytime, anywhere.
              </Text>

              {/* Log in button */}
              <TouchableOpacity
                onPress={handleLogin}
                style={{
                  width: 352.52,
                  height: 52,
                  backgroundColor: Colors.primary,
                  borderRadius: 22,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 11,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: 15,
                    lineHeight: 15 * 1.5,
                    letterSpacing: 0.2,
                    color: Colors.white,
                  }}
                >
                  Log in
                </Text>
              </TouchableOpacity>

              {/* Explore button */}
              <TouchableOpacity
                onPress={handleExplore}
                style={{
                  width: 352.52,
                  height: 52,
                  backgroundColor: Colors.white,
                  borderRadius: 22,
                  borderWidth: 0.8,
                  borderColor: Colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 13,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: 15,
                    lineHeight: 15 * 1.5,
                    letterSpacing: 0.2,
                    color: Colors.primary,
                  }}
                >
                  Explore
                </Text>
              </TouchableOpacity>

              {/* Terms and conditions */}
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', width: 352.52, paddingHorizontal: 0 }}>
                <TouchableOpacity
                  onPress={() => setAgreeToTerms(!agreeToTerms)}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 3,
                    borderWidth: 1.5,
                    borderColor: agreeToTerms ? Colors.primary : '#DDDDDD',
                    backgroundColor: agreeToTerms ? Colors.primary : Colors.white,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 5,
                    marginTop: -1.6,
                  }}
                >
                  {agreeToTerms && (
                    <Text style={{ color: Colors.white, fontSize: 12, fontWeight: 'bold' }}>✓</Text>
                  )}
                </TouchableOpacity>

                <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
                  <Text
                    style={{
                      fontFamily: 'Poppins',
                      fontWeight: '400',
                      fontSize: 11,
                      lineHeight: 11 * 1.6,
                      color: Colors.black,
                    }}
                  >
                    By continuing, you agree to our{' '}
                  </Text>
                  <Text
                    style={{
                      fontFamily: 'Poppins',
                      fontWeight: '500',
                      fontSize: 11,
                      lineHeight: 11 * 1.6,
                      color: Colors.primary,
                    }}
                  >
                    Terms
                  </Text>
                  <Text
                    style={{
                      fontFamily: 'Poppins',
                      fontWeight: '400',
                      fontSize: 11,
                      lineHeight: 11 * 1.6,
                      color: Colors.black,
                    }}
                  >
                    {' '}and{' '}
                  </Text>
                  <Text
                    style={{
                      fontFamily: 'Poppins',
                      fontWeight: '500',
                      fontSize: 11,
                      lineHeight: 11 * 1.6,
                      color: Colors.primary,
                    }}
                  >
                    Privacy Policy.
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
