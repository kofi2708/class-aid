import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { User, GraduationCap, Users } from 'lucide-react-native';
import { supabase, profileService, Class } from '@/lib/supabase';

type UserRole = 'student' | 'teacher' | 'parent';

interface RoleOption {
  id: UserRole;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  color: string;
}

const roleOptions: RoleOption[] = [
  {
    id: 'student',
    title: 'Student',
    description: 'I am a student looking to learn and connect with teachers',
    icon: GraduationCap,
    color: '#22592d',
  },
  {
    id: 'teacher',
    title: 'Teacher',
    description: 'I am a teacher who wants to connect with students',
    icon: User,
    color: '#38A169',
  },
  {
    id: 'parent',
    title: 'Parent',
    description: 'I am a parent monitoring my child\'s education',
    icon: Users,
    color: '#D4A012',
  },
];

export default function SetupProfileScreen() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(false);

  console.log('🔧 SetupProfileScreen loaded');

  const handleRoleSelection = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleContinue = async () => {
    if (!selectedRole) {
      Alert.alert('Error', 'Please select your role to continue');
      return;
    }



    try {
      setLoading(true);

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'Please sign in again');
        router.replace('/auth/signin');
        return;
      }

      // Check payment status before allowing profile setup
      const { data: userData, error: paymentError } = await supabase
        .from('users')
        .select('has_paid')
        .eq('id', user.id)
        .maybeSingle();

      if (paymentError || !userData) {
        Alert.alert('Payment Required', 'Please complete your payment before setting up your profile.');
        router.replace('/auth/signin');
        return;
      }

      if (!userData.has_paid) {
        Alert.alert('Payment Required', 'Please complete your payment before setting up your profile');
        await supabase.auth.signOut();
        router.replace('/');
        return;
      }

      // Get or create profile, then update with selected role
      const profile = await profileService.getProfile(user.id);
      
      if (!profile) {
        Alert.alert('Error', 'Failed to create your profile. Please try again.');
        return;
      }

      // Update profile with role first
      const { error } = await profileService.updateProfile(profile.id, { role: selectedRole });
      if (error) {
        console.error('Error updating profile:', error);
        Alert.alert('Error', 'Failed to update your profile. Please try again.');
        return;
      }

      // Profile setup complete - all users will be redirected to main app
      // Students will need admin approval and class assignment before accessing content
      Alert.alert(
        'Profile Setup Complete!',
        selectedRole === 'student' 
          ? 'Your profile has been created. An administrator will review and assign you to a class soon.'
          : 'Your profile has been created successfully!',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)')
          }
        ]
      );
    } catch (error) {
      console.error('Profile setup error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderRoleOption = (option: RoleOption) => {
    const isSelected = selectedRole === option.id;
    const IconComponent = option.icon;

    return (
      <TouchableOpacity
        key={option.id}
        style={[
          styles.roleOption,
          isSelected && { borderColor: option.color, backgroundColor: `${option.color}10` }
        ]}
        onPress={() => handleRoleSelection(option.id)}
        disabled={loading}
      >
        <View style={[styles.roleIcon, { backgroundColor: option.color }]}>
          <IconComponent size={24} color="#FFFFFF" />
        </View>
        
        <View style={styles.roleContent}>
          <Text style={[styles.roleTitle, isSelected && { color: option.color }]}>
            {option.title}
          </Text>
          <Text style={styles.roleDescription}>
            {option.description}
          </Text>
        </View>
        
        <View style={[
          styles.radioButton,
          isSelected && { borderColor: option.color, backgroundColor: option.color }
        ]}>
          {isSelected && <View style={styles.radioButtonInner} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Complete Your Profile</Text>
          <Text style={styles.subtitle}>
            Help us personalize your experience by selecting your role
          </Text>
        </View>

        <View style={styles.rolesContainer}>
          <Text style={styles.sectionTitle}>I am a...</Text>
          
          <View style={styles.rolesList}>
            {roleOptions.map(renderRoleOption)}
          </View>
        </View>



        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.continueButton,
              { 
                opacity: selectedRole && !loading ? 1 : 0.5,
                backgroundColor: selectedRole ? roleOptions.find(r => r.id === selectedRole)?.color : '#8E8E93'
              }
            ]}
            onPress={handleContinue}
            disabled={!selectedRole || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.continueButtonText}>
                {selectedRole === 'student' ? 'Choose Class' : 'Continue'}
              </Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footerNote}>
            You can change your role later in your profile settings
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  rolesContainer: {
    flex: 1,
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 24,
  },
  rolesList: {
    gap: 16,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  roleContent: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  roleDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
  },
  continueButton: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footerNote: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 18,
  },
});