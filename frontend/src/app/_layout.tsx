import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
    },
  },
});

export default function RootLayout() {
  const { isAuthenticated, initAuth, isLoading } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerShown: false,
          animationEnabled: true,
        }}
      >
        <Stack.Screen name="auth/splash" options={{ animationEnabled: false }} />
        <Stack.Screen name="auth/onboarding" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="auth/verify-phone" />
        <Stack.Screen name="(tabs)" options={{ animationEnabled: false }} />
        <Stack.Screen name="call/[id]" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="call/camera-preview" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="call/live/[id]" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="call/celebrations/[id]" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="party/chat/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="call/create" options={{ presentation: 'modal' }} />
        <Stack.Screen name="call/join" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chat/[userId]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile/edit" options={{ presentation: 'modal' }} />
      </Stack>
    </QueryClientProvider>
  );
}
