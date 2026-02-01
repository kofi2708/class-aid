import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  Linking,
} from 'react-native';
import { router } from 'expo-router';
import { Mail, Lock, Eye, EyeOff, ArrowLeft, Clock, CreditCard } from 'lucide-react-native';
import { supabase, paymentConfigService } from '@/lib/supabase';
import { sessionService } from '@/lib/sessionService';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPaymentPendingModal, setShowPaymentPendingModal] = useState(false);
  const [showAdminPendingModal, setShowAdminPendingModal] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState({
    momo_number: '0123456789',
    whatsapp_number: '233123456789',
    whatsapp_link: 'https://wa.me/233123456789'
  });

  // Load payment configuration when component mounts
  React.useEffect(() => {
    loadPaymentConfig();
  }, []);

  const loadPaymentConfig = async () => {
    try {
      const config = await paymentConfigService.getActiveConfig();
      setPaymentConfig(config);
    } catch (error) {
      // Silently use default values if loading fails
      setPaymentConfig({
        momo_number: '0123456789',
        whatsapp_number: '233123456789',
        whatsapp_link: 'https://wa.me/233123456789'
      });
    }
  };

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      
      console.log('🔐 Attempting signin with:', { email: email.trim().toLowerCase() });
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: password,
      });

      console.log('🔐 Signin response:', { data: data?.user?.id, error });

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          Alert.alert('Error', 'Invalid email or password. Please check your credentials and try again.');
        } else if (error.message.includes('Email not confirmed')) {
          Alert.alert('Error', 'Please check your email and click the confirmation link before signing in.');
        } else {
          Alert.alert('Error', error.message);
        }
        return;
      }

      if (data.user && data.session) {
        console.log('✅ User signed in successfully:', data.user.id);
        
        // Check payment status from users table
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('has_paid')
          .eq('id', data.user.id)
          .maybeSingle();

        console.log('💳 User status check:', { userData, userError });

        if (userError) {
          console.error('Error checking user status:', userError);
          Alert.alert('Error', 'Failed to verify account status. Please try again.');
          return;
        }

        // If payment not confirmed, show payment pending modal and sign out
        if (!userData || !userData.has_paid) {
          console.log('❌ Payment not confirmed, showing payment modal');
          setShowPaymentPendingModal(true);
          return;
        }

        console.log('✅ Payment confirmed');

        // Check if user has a profile
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('user_id', data.user.id)
          .maybeSingle();

        console.log('👤 Profile check:', { profile, profileError });

        if (profileError) {
          console.error('Error checking profile:', profileError);
        }

        if (!profile) {
          // Profile doesn't exist - this shouldn't happen as signup creates profile
          // Show class assignment pending modal as fallback
          console.log('⚠️ No profile found, showing class assignment pending modal');
          setShowAdminPendingModal(true);
          return;
        } else if (!profile.class_id) {
          // User has profile but no class assigned yet (admin needs to assign)
          console.log('⏳ Profile exists but no class assigned, showing assignment pending modal');
          setShowAdminPendingModal(true);
          return;
        }

        // Check if user has an active session on another device
        console.log('🔍 Checking for existing sessions on other devices...');
        const existingSession = await sessionService.checkExistingSession(data.user.id);

        if (existingSession) {
          console.log('⚠️ Found existing session on:', existingSession.device_name);
          // Show alert asking if they want to logout other device
          Alert.alert(
            'Already Logged In',
            `You are already logged in on another device (${existingSession.device_name || 'Unknown Device'}).\n\nLogging in here will log you out from that device.\n\nDo you want to continue?`,
            [
              {
                text: 'Cancel',
                style: 'cancel',
                onPress: async () => {
                  console.log('❌ User cancelled login, signing out...');
                  await supabase.auth.signOut();
                  setLoading(false);
                },
              },
              {
                text: 'Yes, Login Here',
                onPress: async () => {
                  console.log('✅ User confirmed, forcing logout of other device...');
                  // Force logout other device and create new session
                  const sessionCreated = await sessionService.forceLogoutOtherDevices(
                    data.user!.id,
                    data.session!.access_token
                  );

                  if (sessionCreated) {
                    console.log('✅ Session created, redirecting to main app');
                    router.replace('/(tabs)');
                  } else {
                    Alert.alert('Error', 'Failed to create session. Please try again.');
                    await supabase.auth.signOut();
                  }
                  setLoading(false);
                },
              },
            ],
            { cancelable: false }
          );
        } else {
          // No existing session, create new one
          console.log('✅ No existing session found, creating new session...');
          const sessionCreated = await sessionService.createSession(
            data.user.id,
            data.session.access_token
          );

          if (sessionCreated) {
            console.log('✅ Session created successfully, redirecting to main app');
            router.replace('/(tabs)');
          } else {
            Alert.alert('Error', 'Failed to create session. Please try again.');
            await supabase.auth.signOut();
          }
        }
      }
    } catch (error) {
      console.error('Sign in error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentPendingClose = async () => {
    setShowPaymentPendingModal(false);
    // Sign out the user since they haven't paid yet
    await supabase.auth.signOut();
  };

  const handleAdminPendingClose = async () => {
    setShowAdminPendingModal(false);
    // Sign out the user since they haven't been approved yet
    await supabase.auth.signOut();
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Reset Password', 'Please enter your email address first, then tap "Forgot Password?"');
      return;
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
      
      if (error) {
        Alert.alert('Error', error.message);
      } else {
        Alert.alert(
          'Password Reset',
          'If an account with this email exists, you will receive a password reset link shortly.'
        );
      }
    } catch (error) {
      console.error('Password reset error:', error);
      Alert.alert('Error', 'Failed to send password reset email. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#22592d" />
            </TouchableOpacity>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to your Ceduaid School account</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View style={styles.inputContainer}>
                <Mail size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  placeholderTextColor="#8E8E93"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={styles.inputContainer}>
                <Lock size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor="#8E8E93"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#8E8E93" />
                  ) : (
                    <Eye size={20} color="#8E8E93" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={styles.forgotPassword}
              onPress={handleForgotPassword}
              disabled={loading}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.signInButton, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleSignIn}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.signInButtonText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.signUpLink}
              onPress={() => router.push('/auth/signup')}
              disabled={loading}
            >
              <Text style={styles.signUpLinkText}>
                Don't have an account? <Text style={styles.signUpLinkHighlight}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Payment Pending Modal */}
      <Modal
        visible={showPaymentPendingModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handlePaymentPendingClose}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Clock size={48} color="#D4A012" />
              <Text style={styles.modalTitle}>Payment Confirmation Pending</Text>
              <Text style={styles.modalSubtitle}>Your payment is not yet confirmed</Text>
            </View>

            <View style={styles.pendingMessage}>
              <Text style={styles.pendingText}>
                Your payment is not yet confirmed. Please wait a few minutes and try again.
              </Text>
              
              <View style={styles.reminderBox}>
                <CreditCard size={20} color="#22592d" />
                <View style={styles.reminderContent}>
                  <Text style={styles.reminderTitle}>Payment Reminder</Text>
                  <Text style={styles.reminderText}>
                    If you haven't made payment yet, please send payment to MoMo: <Text style={styles.highlightText}>{paymentConfig.momo_number}</Text> and screenshot to WhatsApp: <Text 
                      style={styles.highlightText}
                      onPress={() => Linking.openURL(paymentConfig.whatsapp_link)}
                    >
                      {paymentConfig.whatsapp_number}
                    </Text>
                  </Text>
                  <TouchableOpacity 
                    style={styles.whatsappButton}
                    onPress={() => Linking.openURL(paymentConfig.whatsapp_link)}
                  >
                    <Text style={styles.whatsappButtonText}>Open WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handlePaymentPendingClose}
            >
              <Text style={styles.modalButtonText}>I'll try again later</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Admin Approval Pending Modal */}
      <Modal
        visible={showAdminPendingModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleAdminPendingClose}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Clock size={48} color="#D4A012" />
              <Text style={styles.modalTitle}>Class Assignment Pending</Text>
              <Text style={styles.modalSubtitle}>You haven't been assigned to a class yet</Text>
            </View>

            <View style={styles.pendingMessage}>
              <Text style={styles.pendingText}>
                Your payment has been confirmed and your profile is set up, but you haven't been assigned to a class yet.
              </Text>
              
              <View style={styles.reminderBox}>
                <Clock size={20} color="#22592d" />
                <View style={styles.reminderContent}>
                  <Text style={styles.reminderTitle}>What happens next?</Text>
                  <Text style={styles.reminderText}>
                    • An administrator will assign you to the appropriate class based on your form level
                    • You'll get access to your class content once assigned
                    • This usually takes 1-2 business days
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handleAdminPendingClose}
            >
              <Text style={styles.modalButtonText}>I understand</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    position: 'absolute',
    top: -20,
    left: 0,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
  },
  inputIcon: {
    marginLeft: 16,
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    paddingRight: 16,
    fontSize: 16,
    color: '#000000',
  },
  eyeButton: {
    padding: 16,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPasswordText: {
    fontSize: 14,
    color: '#22592d',
    fontWeight: '600',
  },
  signInButton: {
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  signInButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  dividerText: {
    fontSize: 14,
    color: '#8E8E93',
    marginHorizontal: 16,
  },
  signUpLink: {
    alignItems: 'center',
  },
  signUpLinkText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  signUpLinkHighlight: {
    color: '#22592d',
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 40,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
  pendingMessage: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  pendingText: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  reminderBox: {
    flexDirection: 'row',
    backgroundColor: '#22592d15',
    borderRadius: 12,
    padding: 16,
  },
  reminderContent: {
    flex: 1,
    marginLeft: 12,
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22592d',
    marginBottom: 4,
  },
  reminderText: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 18,
  },
  highlightText: {
    fontWeight: '700',
    color: '#22592d',
  },
  modalButton: {
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  whatsappButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});