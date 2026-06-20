import { View, Text, Image, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Colors } from '@/constants/theme';

const { width, height } = Dimensions.get('window');

const AccentDot = ({ size, x, y }: { size: number; x: number; y: number }) => (
  <View
    style={{
      position: 'absolute',
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: Colors.primary,
      left: x,
      top: y,
    }}
  />
);

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/auth/login');
    }, 3000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={{ flex: 1, backgroundColor: Colors.white, position: 'relative', overflow: 'hidden' }}>
      {/* Decorative dots */}
      <AccentDot size={16.77} x={21.43} y={139} />
      <AccentDot size={12.19} x={375.05} y={206.06} />
      <AccentDot size={19.81} x={18} y={366} />
      <AccentDot size={10.67} x={385.72} y={401.16} />
      <AccentDot size={15.24} x={36.68} y={690.76} />
      <AccentDot size={9.15} x={365.9} y={651.13} />
      <AccentDot size={13.72} x={73.26} y={180.15} />
      <AccentDot size={7.62} x={324.75} y={241.12} />
      <AccentDot size={27.94} x={110} y={787} />
      <AccentDot size={27.94} x={341.06} y={34.76} />
      <AccentDot size={10.67} x={21} y={574} />
      <AccentDot size={7.62} x={336.94} y={545.96} />
      <AccentDot size={6.1} x={131.18} y={263.98} />
      <AccentDot size={6.1} x={280.55} y={355.44} />
      <AccentDot size={4.57} x={256.16} y={462.13} />

      {/* Party images */}
      <Image
        source={require('@/assets/splash-images/party-1-56f008.png')}
        style={{
          position: 'absolute',
          left: -49,
          top: -32,
          width: 217.91,
          height: 240.13,
        }}
        resizeMode="cover"
      />
      <Image
        source={require('@/assets/splash-images/party-2-76d604.png')}
        style={{
          position: 'absolute',
          right: -50,
          bottom: 260,
          width: 264.26,
          height: 262.98,
        }}
        resizeMode="cover"
      />
      <Image
        source={require('@/assets/splash-images/party-3-6d5c8d.png')}
        style={{
          position: 'absolute',
          right: -95,
          top: 130,
          width: 163.51,
          height: 155.3,
        }}
        resizeMode="cover"
      />
      <Image
        source={require('@/assets/splash-images/party-4-4c169b.png')}
        style={{
          position: 'absolute',
          left: -5,
          bottom: 380,
          width: 109.32,
          height: 106.1,
        }}
        resizeMode="cover"
      />

      {/* Center content */}
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {/* Logo with gradient */}
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 26,
            shadowColor: Colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 1,
            shadowRadius: 12,
            elevation: 12,
            marginBottom: 20,
            overflow: 'hidden',
          }}
        >
          <LinearGradient
            colors={['#FF7A2F', Colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              width: '100%',
              height: '100%',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 24, fontWeight: 'bold', color: Colors.white }}>🎉</Text>
          </LinearGradient>
        </View>

        {/* Brand name */}
        <Text
          style={{
            fontSize: 27.8,
            fontWeight: '800',
            fontFamily: 'Sora',
            color: '#111111',
            textAlign: 'center',
            letterSpacing: -1.0,
            lineHeight: 27.8 * 1.007,
            marginBottom: 6,
          }}
        >
          LetzParty
        </Text>

        {/* Tagline */}
        <Text
          style={{
            fontSize: 10,
            fontWeight: '600',
            fontFamily: 'Sora',
            color: '#BBBBBB',
            textAlign: 'center',
            letterSpacing: 3,
            lineHeight: 10 * 1.26,
            textTransform: 'uppercase',
          }}
        >
          Celebrate{'\n'}Together
        </Text>
      </View>
    </View>
  );
}
