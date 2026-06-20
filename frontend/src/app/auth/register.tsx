import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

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
        backgroundColor: '#FFB184',
        transform: [{ rotate: '45deg' }],
      }}
    />
  </View>
);

export default function RegisterScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [isLogin, setIsLogin] = useState(false);

  const handleRegister = () => {
    if (!agreeToTerms) {
      alert('Please agree to the Terms and Privacy Policy');
      return;
    }
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    // TODO: Implement register logic
    router.push('/auth/verify-phone');
  };

  const handleSocialSignup = (provider: string) => {
    // TODO: Implement social signup
    console.log(`Sign up with ${provider}`);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: Colors.white }}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: 402, alignSelf: 'center', position: 'relative' }}>
          {/* Decorative floating sparkles (background) */}
          <View style={{ position: 'absolute', top: 38, left: 0, width: 402, height: 820, opacity: 0.3 }}>
            {/* Large stars */}
            <Star size={23.23} x={13.92} y={144.33} opacity={1} />
            <Star size={46.47} x={224.77} y={701.1} opacity={1} />
            <Star size={46.47} x={346.3} y={186.66} opacity={1} />
            <Star size={23.23} x={343.92} y={310.49} opacity={1} />
            <Star size={23.23} x={32.38} y={328.68} opacity={1} />
            <Star size={46.47} x={352.3} y={-12.95} opacity={1} />
            <Star size={46.47} x={-16.7} y={511.42} opacity={1} />
            <Star size={46.47} x={368.77} y={386.77} opacity={1} />

            {/* Small decorative sparkles */}
            <View style={{ position: 'absolute', width: 9, height: 10.93, left: 27.02, top: 713.25, backgroundColor: 'rgba(255, 180, 80, 0.5)', borderRadius: 5 }} />
            <View style={{ position: 'absolute', width: 8, height: 8.2, left: 16.02, top: 38.12, backgroundColor: 'rgba(255, 140, 60, 0.6)', borderRadius: 4 }} />
            <View style={{ position: 'absolute', width: 12, height: 13.67, left: 144.02, top: -19.28, backgroundColor: 'rgba(255, 100, 30, 0.4)', borderRadius: 6 }} />
            <View style={{ position: 'absolute', width: 6, height: 8.2, left: 194.02, top: 755.62, backgroundColor: 'rgba(255, 200, 100, 0.5)', borderRadius: 3 }} />
            <View style={{ position: 'absolute', width: 9, height: 10.93, left: 334.02, top: 659.95, backgroundColor: 'rgba(255, 140, 60, 0.4)', borderRadius: 5 }} />
            <View style={{ position: 'absolute', width: 6, height: 8.2, left: 324.02, top: 10.79, backgroundColor: 'rgba(255, 120, 40, 0.5)', borderRadius: 3 }} />
            <View style={{ position: 'absolute', width: 7, height: 8.2, left: 0.02, top: 375.69, backgroundColor: 'rgba(255, 200, 100, 0.4)', borderRadius: 4 }} />
            <View style={{ position: 'absolute', width: 10, height: 10.93, left: 392.02, top: 334.69, backgroundColor: 'rgba(255, 140, 60, 0.35)', borderRadius: 5 }} />
          </View>

          {/* Status bar */}
          <View style={{ height: 36.8, paddingTop: 16.8, paddingHorizontal: 28.86, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: 'Poppins', fontWeight: '700', fontSize: 14, color: '#1A1A1A' }}>9:41</Text>
            <View style={{ width: 72, height: 12, backgroundColor: '#CCCCCC', borderRadius: 6 }} />
          </View>

          {/* Top navigation */}
          <View style={{ paddingHorizontal: 8, paddingTop: 44, paddingBottom: 20, flexDirection: 'row', alignItems: 'center' }}>
            {/* Back button */}
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 42.88,
                height: 41.6,
                backgroundColor: '#F7F7F7',
                borderRadius: 12,
                borderWidth: 0.8,
                borderColor: '#AAAAAA',
                justifyContent: 'center',
                alignItems: 'center',
                marginLeft: 14.74,
              }}
            >
              <Ionicons name="chevron-back" size={18} color="#AAAAAA" />
            </TouchableOpacity>

            {/* Logo */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 12.25 }}>
              <View
                style={{
                  width: 28.86,
                  height: 28,
                  backgroundColor: Colors.primary,
                  borderRadius: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 14, color: Colors.white, fontWeight: 'bold' }}>🎉</Text>
              </View>
              <View style={{ marginLeft: 8.25 }}>
                <Text style={{ fontFamily: 'Poppins', fontWeight: '700', fontSize: 16, letterSpacing: -0.3, color: '#1A1A1A' }}>
                  Letz
                  <Text style={{ fontFamily: 'Poppins', fontWeight: '300', fontSize: 16, letterSpacing: -0.3, color: '#7A7A7A' }}>
                    Party
                  </Text>
                </Text>
              </View>
            </View>
          </View>

          {/* Page heading */}
          <View style={{ paddingHorizontal: 24.74, marginTop: 12.8 }}>
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '800',
                fontSize: 26,
                lineHeight: 26 * 1.2,
                letterSpacing: -0.5,
                color: '#1A1A1A',
                marginBottom: 8,
              }}
            >
              Create Account
            </Text>
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '400',
                fontSize: 14,
                lineHeight: 14 * 1.5,
                color: '#7A7A7A',
              }}
            >
              Join the party and celebrate together
            </Text>
          </View>

          {/* Pill toggle (Login/Register) */}
          <View
            style={{
              marginHorizontal: 41,
              marginTop: 35.47,
              height: 49.86,
              backgroundColor: '#F8F3F3',
              borderRadius: 27.88,
              borderWidth: 1,
              borderColor: '#D5CFCF',
              flexDirection: 'row',
              padding: 4.5,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                setIsLogin(true);
                router.push('/auth/login');
              }}
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 13,
                  lineHeight: 13 * 1.5,
                  color: '#AAAAAA',
                }}
              >
                Login
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsLogin(false)}
              style={{
                flex: 1,
                backgroundColor: !isLogin ? Colors.white : 'transparent',
                borderRadius: 27.88,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: !isLogin ? '#000' : 'transparent',
                shadowOffset: { width: 0, height: 0.93 },
                shadowOpacity: !isLogin ? 0.2 : 0,
                shadowRadius: !isLogin ? 23.24 : 0,
                elevation: !isLogin ? 5 : 0,
              }}
            >
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 13,
                  lineHeight: 13 * 1.5,
                  color: !isLogin ? Colors.primary : '#AAAAAA',
                }}
              >
                Register
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form body */}
          <View style={{ paddingHorizontal: 47, marginTop: 17.73 }}>
            {/* Username field */}
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '600',
                fontSize: 12,
                lineHeight: 12 * 1.5,
                letterSpacing: 0.2,
                color: '#1A1A1A',
                marginBottom: 8.91,
              }}
            >
              Username
            </Text>
            <View
              style={{
                height: 48.43,
                backgroundColor: Colors.white,
                borderRadius: 30,
                borderWidth: 0.72,
                borderColor: username ? Colors.primary : '#B3ACAC',
                shadowColor: username ? Colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: username ? 0.08 : 0,
                shadowRadius: 2.71,
                elevation: username ? 2 : 0,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14.46,
                marginBottom: 20,
              }}
            >
              <Ionicons name="person-outline" size={16} color="#BBBBBB" />
              <TextInput
                value={username}
                onChangeText={setUsername}
                placeholder="Enter your username"
                placeholderTextColor="#757575"
                style={{
                  flex: 1,
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 12.65,
                  lineHeight: 12.65 * 1.5,
                  color: '#1A1A1A',
                  marginLeft: 13.63,
                }}
                autoCapitalize="none"
              />
            </View>

            {/* Phone field */}
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '600',
                fontSize: 12,
                lineHeight: 12 * 1.5,
                letterSpacing: 0.2,
                color: '#1A1A1A',
                marginBottom: 8.91,
              }}
            >
              Phone Number
            </Text>
            <View
              style={{
                height: 48.43,
                backgroundColor: Colors.white,
                borderRadius: 30,
                borderWidth: 0.72,
                borderColor: phone ? Colors.primary : '#B3ACAC',
                shadowColor: phone ? Colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: phone ? 0.08 : 0,
                shadowRadius: 2.71,
                elevation: phone ? 2 : 0,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14.46,
                marginBottom: 20,
              }}
            >
              <Ionicons name="call-outline" size={16} color="#BBBBBB" />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                placeholder="+91 98765 43210"
                placeholderTextColor="#757575"
                style={{
                  flex: 1,
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 12.65,
                  lineHeight: 12.65 * 1.5,
                  color: '#1A1A1A',
                  marginLeft: 13.63,
                }}
                keyboardType="phone-pad"
              />
            </View>

            {/* Email field */}
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '600',
                fontSize: 12,
                lineHeight: 12 * 1.5,
                letterSpacing: 0.2,
                color: '#1A1A1A',
                marginBottom: 8.91,
              }}
            >
              Email (Optional)
            </Text>
            <View
              style={{
                height: 48.43,
                backgroundColor: Colors.white,
                borderRadius: 30,
                borderWidth: 0.72,
                borderColor: email ? Colors.primary : '#B3ACAC',
                shadowColor: email ? Colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: email ? 0.08 : 0,
                shadowRadius: 2.71,
                elevation: email ? 2 : 0,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14.46,
                marginBottom: 20,
              }}
            >
              <Ionicons name="mail-outline" size={16} color="#BBBBBB" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="your.email@example.com"
                placeholderTextColor="#757575"
                style={{
                  flex: 1,
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 12.65,
                  lineHeight: 12.65 * 1.5,
                  color: '#1A1A1A',
                  marginLeft: 13.63,
                }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password field */}
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '600',
                fontSize: 12,
                lineHeight: 12 * 1.5,
                letterSpacing: 0.2,
                color: '#1A1A1A',
                marginBottom: 8.91,
              }}
            >
              Password
            </Text>
            <View
              style={{
                height: 48.43,
                backgroundColor: Colors.white,
                borderRadius: 30,
                borderWidth: 0.72,
                borderColor: password ? Colors.primary : '#B3ACAC',
                shadowColor: password ? Colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: password ? 0.08 : 0,
                shadowRadius: 2.71,
                elevation: password ? 2 : 0,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14.46,
                marginBottom: 20,
              }}
            >
              <Ionicons name="lock-closed-outline" size={16} color="#BBBBBB" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor="#757575"
                secureTextEntry={!showPassword}
                style={{
                  flex: 1,
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 12.65,
                  lineHeight: 12.65 * 1.5,
                  color: '#1A1A1A',
                  marginLeft: 13.63,
                }}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={16} color="#BBBBBB" />
              </TouchableOpacity>
            </View>

            {/* Confirm Password field */}
            <Text
              style={{
                fontFamily: 'Poppins',
                fontWeight: '600',
                fontSize: 12,
                lineHeight: 12 * 1.5,
                letterSpacing: 0.2,
                color: '#1A1A1A',
                marginBottom: 8.91,
              }}
            >
              Confirm Password
            </Text>
            <View
              style={{
                height: 48.43,
                backgroundColor: Colors.white,
                borderRadius: 30,
                borderWidth: 0.72,
                borderColor: confirmPassword ? Colors.primary : '#B3ACAC',
                shadowColor: confirmPassword ? Colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: confirmPassword ? 0.08 : 0,
                shadowRadius: 2.71,
                elevation: confirmPassword ? 2 : 0,
                flexDirection: 'row',
                alignItems: 'center',
                paddingHorizontal: 14.46,
                marginBottom: 20,
              }}
            >
              <Ionicons name="lock-closed-outline" size={16} color="#BBBBBB" />
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm your password"
                placeholderTextColor="#757575"
                secureTextEntry={!showConfirmPassword}
                style={{
                  flex: 1,
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 12.65,
                  lineHeight: 12.65 * 1.5,
                  color: '#1A1A1A',
                  marginLeft: 13.63,
                }}
              />
              <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                <Ionicons name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'} size={16} color="#BBBBBB" />
              </TouchableOpacity>
            </View>

            {/* Terms checkbox */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 20 }}>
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
                  marginRight: 8,
                  marginTop: 2,
                }}
              >
                {agreeToTerms && (
                  <Text style={{ color: Colors.white, fontSize: 12, fontWeight: 'bold' }}>✓</Text>
                )}
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '400',
                    fontSize: 11,
                    lineHeight: 11 * 1.6,
                    color: Colors.black,
                  }}
                >
                  I agree to the{' '}
                  <Text style={{ fontWeight: '500', color: Colors.primary }}>Terms of Service</Text>
                  {' '}and{' '}
                  <Text style={{ fontWeight: '500', color: Colors.primary }}>Privacy Policy</Text>
                </Text>
              </View>
            </View>

            {/* Register button */}
            <TouchableOpacity
              onPress={handleRegister}
              style={{
                height: 49,
                backgroundColor: Colors.primary,
                borderRadius: 30,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: Colors.primary,
                shadowOffset: { width: 0, height: 3.81 },
                shadowOpacity: 0.28,
                shadowRadius: 15.25,
                elevation: 5,
                marginBottom: 21.6,
              }}
            >
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 14.3,
                  lineHeight: 14.3 * 1.5,
                  color: Colors.white,
                }}
              >
                Create Account
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20.4 }}>
              <View style={{ flex: 1, height: 1, backgroundColor: '#9F9F9F' }} />
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '500',
                  fontSize: 12,
                  lineHeight: 12 * 1.5,
                  color: '#4F4D4D',
                  marginHorizontal: 13.16,
                }}
              >
                or sign up with
              </Text>
              <View style={{ flex: 1, height: 1, backgroundColor: '#9F9F9F' }} />
            </View>

            {/* Social signup buttons */}
            <View style={{ flexDirection: 'row', gap: 15.46, marginBottom: 20.4 }}>
              <TouchableOpacity
                onPress={() => handleSocialSignup('Google')}
                style={{
                  flex: 1,
                  height: 54,
                  backgroundColor: '#FFE3D3',
                  borderRadius: 20,
                  borderWidth: 0.8,
                  borderColor: '#FFA06B',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View style={{ width: 18, height: 18, marginRight: 4 }}>
                  <Text style={{ fontSize: 16 }}>G</Text>
                </View>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: 13,
                    lineHeight: 13 * 1.5,
                    color: '#1A1A1A',
                  }}
                >
                  Google
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleSocialSignup('Facebook')}
                style={{
                  flex: 1,
                  height: 54,
                  backgroundColor: '#FFE3D3',
                  borderRadius: 20,
                  borderWidth: 0.8,
                  borderColor: '#FFA06B',
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <View style={{ width: 18, height: 18, marginRight: 4 }}>
                  <Text style={{ fontSize: 16, color: '#1877F2' }}>f</Text>
                </View>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: 13,
                    lineHeight: 13 * 1.5,
                    color: '#1A1A1A',
                  }}
                >
                  Facebook
                </Text>
              </TouchableOpacity>
            </View>

            {/* Login link */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 20 }}>
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 13,
                  lineHeight: 13 * 1.5,
                  color: '#7A7A7A',
                }}
              >
                Already have an account?{' '}
              </Text>
              <TouchableOpacity onPress={() => router.push('/auth/login')}>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: 13,
                    lineHeight: 13 * 1.5,
                    color: Colors.primary,
                  }}
                >
                  Log In
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
