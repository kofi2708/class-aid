import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { GraduationCap, BookOpen, Users, MessageCircle } from 'lucide-react-native';
import { supabase, profileService } from '@/lib/supabase';

export default function WelcomeScreen() {
  const [loading, setLoading] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isCheckingAuth = useRef(false);

  // Handle session and navigate
  const handleSessionFound = async (session: any) => {
    try {
      console.log('User session found, checking profile...');
      
      // Check payment status from users table
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('has_paid')
        .eq('id', session.user.id)
        .maybeSingle();

      console.log('User data query result:', { userData, userError });

      if (userError) {
        console.warn('User data error, continuing to check profile:', userError);
      }
      
      // If user explicitly hasn't paid
      if (userData && userData.has_paid === false) {
        console.log('User has not paid, signing out...');
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      // Check profile
      console.log('Checking profile...');
      const profile = await profileService.getProfile(session.user.id);
      console.log('Profile result:', profile ? 'Found' : 'Not found');

      if (profile) {
        console.log('User has profile, redirecting to tabs...');
        router.replace('/(tabs)');
      } else {
        console.log('User needs to set up profile...');
        router.replace('/auth/setup-profile');
      }
    } catch (error) {
      console.error('Error in handleSessionFound:', error);
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuthStatus();
    
    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('Welcome screen - Auth state changed:', event);
      
      if (event === 'SIGNED_OUT') {
        setIsSigningOut(true);
        setLoading(false);
        // Don't redirect when user is signing out, stay on welcome screen
      } else if (event === 'SIGNED_IN' && session) {
        // Use session directly from event - don't call getSession again
        if (!isSigningOut) {
          handleSessionFound(session);
        }
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [isSigningOut]);

  const checkAuthStatus = async () => {
    // Prevent multiple simultaneous checks
    if (isCheckingAuth.current) {
      console.log('Already checking auth, skipping...');
      return;
    }
    
    // Don't check auth status if user is in the process of signing out
    if (isSigningOut) {
      console.log('User is signing out, not checking auth status');
      return;
    }
    
    isCheckingAuth.current = true;
    
    try {
      console.log('Checking auth status on welcome screen...');
      console.log('Calling getSession...');
      
      // Add timeout to prevent hanging forever
      const sessionPromise = supabase.auth.getSession();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Session check timeout')), 5000)
      );
      
      let session = null;
      let sessionError = null;
      
      try {
        const result = await Promise.race([sessionPromise, timeoutPromise]) as any;
        session = result?.data?.session;
        sessionError = result?.error;
      } catch (timeoutError) {
        console.log('Session check timed out, showing welcome screen');
        setLoading(false);
        isCheckingAuth.current = false;
        return;
      }
      
      console.log('getSession completed, session:', session ? 'EXISTS' : 'NULL', 'error:', sessionError);
      
      // If there's a session error, especially refresh token issues, clear everything
      if (sessionError) {
        console.warn('Session error detected, clearing auth state:', sessionError);
        
        // Specifically handle refresh token errors with aggressive cleanup
        if (sessionError.message?.includes('Refresh Token Not Found') || 
            sessionError.message?.includes('Invalid Refresh Token')) {
          // Force clear all local storage and session data
          try {
            await supabase.auth.signOut({ scope: 'local' });
          } catch (signOutError) {
            console.warn('Error during local sign out:', signOutError);
          }
        } else {
          await supabase.auth.signOut();
        }
        
        setLoading(false);
        isCheckingAuth.current = false;
        return;
      }
      
      if (session?.user) {
        await handleSessionFound(session);
      } else {
        // User is not authenticated, show welcome screen
        console.log('No user session, showing welcome screen');
        setLoading(false);
      }
    } catch (error) {
      console.error('Auth check error:', error);
      setLoading(false);
    } finally {
      isCheckingAuth.current = false;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <GraduationCap size={64} color="#22592d" />
          </View>
          <Text style={styles.title}>Ceduaid School</Text>
          <Text style={styles.subtitle}>
            Science & Math in Industry
          </Text>
          <Text style={styles.description}>
            Connect with teachers, join study groups, and explore real-world applications of science and mathematics
          </Text>
        </View>

        <View style={styles.featuresContainer}>
          <View style={styles.feature}>
            <BookOpen size={24} color="#38A169" />
            <Text style={styles.featureText}>Interactive Learning</Text>
          </View>
          <View style={styles.feature}>
            <Users size={24} color="#D4A012" />
            <Text style={styles.featureText}>Study Groups</Text>
          </View>
          <View style={styles.feature}>
            <MessageCircle size={24} color="#22592d" />
            <Text style={styles.featureText}>Teacher Support</Text>
          </View>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.signUpButton}
            onPress={() => router.push('/auth/signup')}
          >
            <Text style={styles.signUpButtonText}>Get Started</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => router.push('/auth/signin')}
          >
            <Text style={styles.signInButtonText}>I already have an account</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#22592d15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#22592d',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  featuresContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 60,
    paddingHorizontal: 20,
  },
  feature: {
    alignItems: 'center',
    flex: 1,
  },
  featureText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666666',
    marginTop: 8,
    textAlign: 'center',
  },
  buttonsContainer: {
    marginBottom: 40,
  },
  signUpButton: {
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#22592d',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  signUpButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  signInButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  signInButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#22592d',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 40,
  },
});