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
} from 'react-native';
import { router } from 'expo-router';
import { Mail, Lock, Eye, EyeOff, User, ArrowLeft, CreditCard, MessageCircle, CircleCheck as CheckCircle } from 'lucide-react-native';
import { supabase, paymentConfigService } from '@/lib/supabase';
import { Linking } from 'react-native';

export default function SignUpScreen() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [form, setForm] = useState<1 | 2 | 3 | null>(null);
  const [contactNumber, setContactNumber] = useState('');
  const [school, setSchool] = useState('');
  const [course, setCourse] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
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
  const validateForm = () => {
    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return false;
    }

    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return false;
    }

    if (!email.includes('@') || !email.includes('.')) {
      Alert.alert('Error', 'Please enter a valid email address');
      return false;
    }

    if (!form) {
      Alert.alert('Error', 'Please select your form (1, 2, or 3)');
      return false;
    }

    if (!contactNumber.trim()) {
      Alert.alert('Error', 'Please enter your contact number');
      return false;
    }

    if (!school.trim()) {
      Alert.alert('Error', 'Please enter your school name');
      return false;
    }

    if (!course.trim()) {
      Alert.alert('Error', 'Please enter your course');
      return false;
    }

    if (!password) {
      Alert.alert('Error', 'Please enter a password');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return false;
    }

    return true;
  };

  const handleSignUp = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      console.log('🚀 Attempting signup with:', { email: email.trim().toLowerCase(), fullName: fullName.trim() });
      
      // Sign up the user
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
        options: {
          data: {
            full_name: fullName.trim(),
            form: form,
            contact_number: contactNumber.trim(),
            school: school.trim(),
            course: course.trim(),
          }
        }
      });

      console.log('📋 Signup response:', { data, error });

      if (error) {
        console.error('❌ Signup error:', error);
        
        if (error.message.includes('User already registered')) {
          Alert.alert(
            'Account Already Exists',
            'An account with this email already exists. Would you like to sign in instead?',
            [
              {
                text: 'Cancel',
                style: 'cancel'
              },
              {
                text: 'Sign In',
                onPress: () => router.replace('/auth/signin')
              }
            ]
          );
        } else if (error.message.includes('Password should be at least')) {
          Alert.alert('Error', 'Password must be at least 6 characters long');
        } else if (error.message.includes('Email address') && error.message.includes('is invalid')) {
          Alert.alert('Invalid Email', 'Please enter a valid email address. Make sure it includes @ and a proper domain (e.g., user@example.com)');
        } else {
          Alert.alert('Error', error.message);
        }
        return;
      }

      if (data.user) {
        console.log('✅ User created successfully:', data.user.id);
        // User record will be automatically created by database trigger
        // Show payment modal
        console.log('📱 Setting showPaymentModal to true');
        setShowPaymentModal(true);
        console.log('📱 showPaymentModal state should now be true');
      } else {
        console.log('❌ No user data returned from signup');
      }
    } catch (error) {
      console.error('Sign up error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentModalClose = () => {
    setShowPaymentModal(false);
    // Sign out the user since they need to complete payment first
    supabase.auth.signOut();
    // Redirect to login page
    router.replace('/auth/signin');
  };

  // Debug logging
  console.log('🔍 Rendering signup screen, showPaymentModal:', showPaymentModal);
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
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join Ceduaid School community</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={styles.inputContainer}>
                <User size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Enter your full name"
                  placeholderTextColor="#8E8E93"
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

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
              <Text style={styles.inputLabel}>Form Level</Text>
              <View style={styles.formSelectionContainer}>
                {[1, 2, 3].map((formLevel) => (
                  <TouchableOpacity
                    key={formLevel}
                    style={[
                      styles.formOption,
                      form === formLevel && styles.formOptionSelected
                    ]}
                    onPress={() => setForm(formLevel as 1 | 2 | 3)}
                    disabled={loading}
                  >
                    <Text style={[
                      styles.formOptionText,
                      form === formLevel && styles.formOptionTextSelected
                    ]}>
                      Form {formLevel}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Contact Number</Text>
              <View style={styles.inputContainer}>
                <MessageCircle size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={contactNumber}
                  onChangeText={setContactNumber}
                  placeholder="Enter your phone number"
                  placeholderTextColor="#8E8E93"
                  keyboardType="phone-pad"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>School</Text>
              <View style={styles.inputContainer}>
                <User size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={school}
                  onChangeText={setSchool}
                  placeholder="Enter your school name"
                  placeholderTextColor="#8E8E93"
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Course</Text>
              <View style={styles.inputContainer}>
                <User size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={course}
                  onChangeText={setCourse}
                  placeholder="Enter your course/program"
                  placeholderTextColor="#8E8E93"
                  autoCapitalize="words"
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
                  placeholder="Create a password"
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

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <View style={styles.inputContainer}>
                <Lock size={20} color="#8E8E93" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm your password"
                  placeholderTextColor="#8E8E93"
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!loading}
                />
                <TouchableOpacity
                  style={styles.eyeButton}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={loading}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#8E8E93" />
                  ) : (
                    <Eye size={20} color="#8E8E93" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.passwordHint}>
              <Text style={styles.passwordHintText}>
                Password must be at least 6 characters long
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.signUpButton, { opacity: loading ? 0.7 : 1 }]}
              onPress={handleSignUp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.signUpButtonText}>Create Account</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.dividerLine} />
            </View>

            <TouchableOpacity
              style={styles.signInLink}
              onPress={() => router.push('/auth/signin')}
              disabled={loading}
            >
              <Text style={styles.signInLinkText}>
                Already have an account? <Text style={styles.signInLinkHighlight}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Payment Instructions Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handlePaymentModalClose}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <CheckCircle size={48} color="#38A169" />
              <Text style={styles.modalTitle}>Account Created Successfully!</Text>
              <Text style={styles.modalSubtitle}>Complete your payment to access the app</Text>
            </View>

            <View style={styles.paymentInstructions}>
              <View style={styles.instructionStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>1</Text>
                </View>
                <View style={styles.stepContent}>
                  <View style={styles.stepHeader}>
                    <CreditCard size={20} color="#22592d" />
                    <Text style={styles.stepTitle}>Make Payment</Text>
                  </View>
                  <Text style={styles.stepDescription}>
                    Send payment to MoMo number: <Text style={styles.highlightText}>{paymentConfig.momo_number}</Text>
                  </Text>
                </View>
              </View>

              <View style={styles.instructionStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>2</Text>
                </View>
                <View style={styles.stepContent}>
                  <View style={styles.stepHeader}>
                    <MessageCircle size={20} color="#25D366" />
                    <Text style={styles.stepTitle}>Send Screenshot</Text>
                  </View>
                  <Text style={styles.stepDescription}>
                    Send payment screenshot to WhatsApp: <Text 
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
                    <MessageCircle size={14} color="#25D366" />
                    <Text style={styles.whatsappButtonText}>Open WhatsApp</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.instructionStep}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>3</Text>
                </View>
                <View style={styles.stepContent}>
                  <View style={styles.stepHeader}>
                    <CheckCircle size={20} color="#38A169" />
                    <Text style={styles.stepTitle}>Wait for Confirmation</Text>
                  </View>
                  <Text style={styles.stepDescription}>
                    Wait at least 5 minutes for admin to confirm your payment, then log back in.
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={handlePaymentModalClose}
            >
              <Text style={styles.modalButtonText}>Okay, got it</Text>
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
  formSelectionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  formOption: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F8F9FA',
    alignItems: 'center',
  },
  formOptionSelected: {
    borderColor: '#22592d',
    backgroundColor: '#22592d10',
  },
  formOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  formOptionTextSelected: {
    color: '#22592d',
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
  passwordHint: {
    marginBottom: 24,
  },
  passwordHintText: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  signUpButton: {
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  signUpButtonText: {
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
  signInLink: {
    alignItems: 'center',
  },
  signInLinkText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  signInLinkHighlight: {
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
  paymentInstructions: {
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
  instructionStep: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#22592d',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepContent: {
    flex: 1,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D36615',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  whatsappButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#25D366',
    marginLeft: 4,
  },
});