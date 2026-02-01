import { Stack } from 'expo-router';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, Alert, Platform, SafeAreaView } from 'react-native';
import Constants from 'expo-constants';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { sessionService } from '@/lib/sessionService';

export default function RootLayout() {
  useFrameworkReady();
  const router = useRouter();
  const authListenerRef = useRef<any>(null);
  const hasSetupAuth = useRef(false);
  const isSigningIn = useRef(false); // Track if we're in the middle of signing in
  
  useEffect(() => {
    // Only set up auth listener once
    if (!hasSetupAuth.current) {
      hasSetupAuth.current = true;
      
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id);
        
        // Handle sign in events - but skip session verification on initial sign in
        // The signin.tsx handles session creation, we only verify on subsequent checks
        if (event === 'SIGNED_IN' && session) {
          console.log('🔐 User signed in event received');
          // Mark that we're signing in - don't verify immediately
          // Session verification will happen periodically or on app resume
          isSigningIn.current = true;
          
          // Reset the flag after a short delay
          setTimeout(() => {
            isSigningIn.current = false;
          }, 5000);
          
          // Just update activity, don't verify (signin.tsx handles initial session)
          await sessionService.updateSessionActivity(session.user.id);
        }
        
        // Handle sign out events
        if (event === 'SIGNED_OUT') {
          console.log('User signed out, redirecting to auth screen');
          // Don't try to get session after sign out - it's already gone
          // Small delay to ensure state is properly cleared
          setTimeout(() => {
            router.replace('/auth/signin');
          }, 100);
        }
        
        // Handle token refresh failures
        if (event === 'TOKEN_REFRESHED' && !session) {
          console.log('Token refresh failed, redirecting to auth screen');
          setTimeout(() => {
            router.replace('/auth/signin');
          }, 100);
        }
      });
      
      authListenerRef.current = subscription;

      return () => {
        if (authListenerRef.current) {
          authListenerRef.current.unsubscribe();
          authListenerRef.current = null;
        }
      };
    }
  }, []); // Empty dependency array
  
  // Update session activity periodically while app is active
  useEffect(() => {
    const activityInterval = setInterval(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        console.log('📡 Updating session activity...');
        await sessionService.updateSessionActivity(session.user.id);
      }
    }, 5 * 60 * 1000); // Update every 5 minutes

    return () => clearInterval(activityInterval);
  }, []);
  
  return (
    <>
      <StatusBar style="light" backgroundColor="#22592d" translucent={false} />
      {Platform.OS === 'ios' && (
        <View style={{ backgroundColor: '#22592d', height: Constants.statusBarHeight }} />
      )}
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth/signin" />
          <Stack.Screen name="auth/signup" />
          <Stack.Screen name="auth/setup-profile" />
          <Stack.Screen name="auth/join-class" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="learning/progress" />
          <Stack.Screen name="study/notes" />
          <Stack.Screen name="+not-found" />
        </Stack>
      </View>
    </>
  );
}