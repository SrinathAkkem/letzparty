import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useRef, useEffect } from 'react';
import { Colors } from '@/constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function VerifyPhoneScreen() {
  const router = useRouter();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(42);
  const inputRefs = useRef<Array<TextInput | null>>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    // Auto-focus next input
    if (text && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = () => {
    const otpCode = otp.join('');
    if (otpCode.length === 4) {
      // TODO: Implement OTP verification
      router.push('/(tabs)');
    }
  };

  const handleResend = () => {
    // TODO: Implement resend OTP
    setTimer(42);
    setOtp(['', '', '', '']);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: Colors.white }}
        contentContainerStyle={{ minHeight: 874 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ width: 402, minHeight: 874, alignSelf: 'center', position: 'relative' }}>
          {/* Top navigation */}
          <View style={{ paddingHorizontal: 0, paddingTop: 36.8, paddingBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
            {/* Back button */}
            <TouchableOpacity
              onPress={() => router.back()}
              style={{
                width: 41.6,
                height: 41.6,
                backgroundColor: '#F7F7F7',
                borderRadius: 12,
                borderWidth: 0.8,
                borderColor: '#EEEEEE',
                justifyContent: 'center',
                alignItems: 'center',
                marginLeft: 24,
              }}
            >
              <Ionicons name="chevron-back" size={18} color="#1A1A1A" />
            </TouchableOpacity>

            {/* Logo */}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 12 }}>
              <View
                style={{
                  width: 28,
                  height: 28,
                  backgroundColor: Colors.primary,
                  borderRadius: 8,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Text style={{ fontSize: 14, color: Colors.white, fontWeight: 'bold' }}>🎉</Text>
              </View>
              <View style={{ marginLeft: 8 }}>
                <Text style={{ fontFamily: 'Poppins', fontWeight: '700', fontSize: 16, letterSpacing: -0.3, color: '#1A1A1A' }}>
                  Letz
                  <Text style={{ fontFamily: 'Poppins', fontWeight: '300', fontSize: 16, letterSpacing: -0.3, color: '#7A7A7A' }}>
                    Party
                  </Text>
                </Text>
              </View>
            </View>
          </View>

          {/* Content area */}
          <View style={{ paddingHorizontal: 0, marginTop: 12 }}>
            {/* Decorative blurred circles */}
            <View style={{ position: 'absolute', top: 163, left: 10, width: 337, height: 353 }}>
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 218,
                  width: 135,
                  height: 135,
                  borderRadius: 67.5,
                  backgroundColor: '#FDC8AA',
                  opacity: 0.8,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  left: 245,
                  top: 149,
                  width: 92,
                  height: 92,
                  borderRadius: 46,
                  backgroundColor: '#FDC8AA',
                  opacity: 1,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  left: 112,
                  top: 0,
                  width: 135,
                  height: 135,
                  borderRadius: 67.5,
                  backgroundColor: '#FDC8AA',
                  opacity: 0.8,
                }}
              />
            </View>

            {/* Icon ring with phone */}
            <View
              style={{
                width: 81.6,
                height: 81.6,
                backgroundColor: '#FFF3EE',
                borderRadius: 24,
                borderWidth: 0.8,
                borderColor: '#FFD4BB',
                alignSelf: 'center',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: 48,
                marginBottom: 29.6,
              }}
            >
              <Ionicons name="chatbox-ellipses-outline" size={36} color={Colors.primary} />
            </View>

            {/* Heading block */}
            <View style={{ paddingHorizontal: 24.74, marginBottom: 77.6 }}>
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '800',
                  fontSize: 26,
                  lineHeight: 31.2,
                  letterSpacing: -0.5,
                  color: '#1A1A1A',
                  textAlign: 'center',
                  marginBottom: 10,
                }}
              >
                Verify your number
              </Text>
              <View>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '400',
                    fontSize: 14,
                    lineHeight: 22.4,
                    color: '#7A7A7A',
                    textAlign: 'center',
                    marginBottom: 4,
                  }}
                >
                  We sent a 4-digit code to
                </Text>
                <Text
                  style={{
                    fontFamily: 'Poppins',
                    fontWeight: '600',
                    fontSize: 14,
                    lineHeight: 22.4,
                    color: '#1A1A1A',
                    textAlign: 'center',
                  }}
                >
                  +91 98765 43210
                </Text>
              </View>
            </View>

            {/* OTP boxes */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 12,
                marginBottom: 25.6,
                paddingHorizontal: 43.8,
              }}
            >
              {otp.map((digit, index) => (
                <View
                  key={index}
                  style={{
                    width: 69.6,
                    height: 73.6,
                    backgroundColor: digit ? '#FFF3EE' : Colors.white,
                    borderRadius: 16,
                    borderWidth: 0.8,
                    borderColor: digit ? Colors.primary : otp[index - 1] && !digit ? Colors.primary : '#AAAAAA',
                    justifyContent: 'center',
                    alignItems: 'center',
                    shadowColor: otp[index - 1] && !digit ? Colors.primary : 'transparent',
                    shadowOffset: { width: 0, height: 0 },
                    shadowOpacity: otp[index - 1] && !digit ? 0.1 : 0,
                    shadowRadius: 0,
                    elevation: otp[index - 1] && !digit ? 3 : 0,
                  }}
                >
                  <TextInput
                    ref={(ref) => (inputRefs.current[index] = ref)}
                    value={digit}
                    onChangeText={(text) => handleOtpChange(text.slice(-1), index)}
                    onKeyPress={(e) => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    style={{
                      width: '100%',
                      height: '100%',
                      fontFamily: 'Poppins',
                      fontWeight: '800',
                      fontSize: 28,
                      letterSpacing: -1,
                      color: Colors.primary,
                      textAlign: 'center',
                    }}
                    placeholderTextColor="#DDDDDD"
                    placeholder={!digit && index > 0 && !otp[index - 1] ? '—' : ''}
                  />
                </View>
              ))}
            </View>

            {/* Timer row */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 10.8, paddingHorizontal: 24.74 }}>
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '400',
                  fontSize: 13,
                  color: '#7A7A7A',
                }}
              >
                Resend code in{' '}
              </Text>
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '700',
                  fontSize: 13,
                  color: Colors.primary,
                }}
              >
                {formatTime(timer)}
              </Text>
            </View>

            {/* Resend link */}
            <TouchableOpacity
              onPress={handleResend}
              disabled={timer > 0}
              style={{ marginBottom: 151.6, paddingHorizontal: 24.74 }}
            >
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 13,
                  color: timer > 0 ? '#7A7A7A' : Colors.primary,
                  textAlign: 'center',
                  textDecorationLine: timer > 0 ? 'none' : 'underline',
                }}
              >
                Didn't receive it?{' '}
                <Text style={{ color: timer > 0 ? '#AAAAAA' : Colors.primary }}>
                  Resend
                </Text>
              </Text>
            </TouchableOpacity>

            {/* Keyboard hint */}
            <View
              style={{
                marginHorizontal: 24.74,
                height: 44,
                backgroundColor: '#F7F7F7',
                borderRadius: 20,
                borderWidth: 0.8,
                borderColor: '#7A7A7A',
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 16,
              }}
            >
              <Ionicons name="keypad-outline" size={16} color="#4B4949" style={{ marginRight: 8 }} />
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '500',
                  fontSize: 12,
                  color: '#4B4949',
                }}
              >
                Enter the code from your SMS
              </Text>
            </View>

            {/* Verify button */}
            <TouchableOpacity
              onPress={handleVerify}
              disabled={otp.join('').length !== 4}
              style={{
                marginHorizontal: 24.74,
                height: 52,
                backgroundColor: otp.join('').length === 4 ? Colors.primary : '#CCCCCC',
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: otp.join('').length === 4 ? Colors.primary : 'transparent',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.28,
                shadowRadius: 16,
                elevation: otp.join('').length === 4 ? 5 : 0,
                marginBottom: 40,
              }}
            >
              <Text
                style={{
                  fontFamily: 'Poppins',
                  fontWeight: '600',
                  fontSize: 15,
                  color: Colors.white,
                }}
              >
                Verify & Continue
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
