import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Save } from 'lucide-react-native';
import { supabase, profileService, Profile } from '@/lib/supabase';

export default function EditProfileScreen() {
  const { profileId } = useLocalSearchParams<{ profileId: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    form: null as 1 | 2 | 3 | null,
    contact_number: '',
    school: '',
    course: '',
    subject: '',
    avatar_url: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'Please log in to edit your profile');
        router.back();
        return;
      }

      const profileData = await profileService.getProfile(user.id);
      setProfile(profileData);
      setFormData({
        full_name: profileData.full_name || '',
        form: profileData.form || null,
        contact_number: profileData.contact_number || '',
        school: profileData.school || '',
        course: profileData.course || '',
        subject: profileData.subject || '',
        avatar_url: profileData.avatar_url || '',
      });
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    if (!formData.full_name.trim()) {
      Alert.alert('Error', 'Full name is required');
      return;
    }

    try {
      setSaving(true);
      
      await profileService.updateProfile(profile.id, {
        full_name: formData.full_name.trim(),
        form: formData.form || undefined,
        contact_number: formData.contact_number.trim() || undefined,
        school: formData.school.trim() || undefined,
        course: formData.course.trim() || undefined,
        subject: formData.subject.trim() || undefined,
        avatar_url: formData.avatar_url.trim() || undefined,
      });

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const getAvatarForRole = (role: string) => {
    switch (role) {
      case 'teacher': return '👩‍🏫';
      case 'student': return '👩‍🎓';
      case 'parent': return '👨‍👩‍👧‍👦';
      default: return '👤';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Profile not found</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
                    <ArrowLeft size={24} color="#22592d" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <TouchableOpacity 
          style={[styles.headerButton, { opacity: saving ? 0.5 : 1 }]} 
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
                        <ActivityIndicator size="small" color="#22592d" />
          ) : (
            <Save size={24} color="#22592d" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Text style={styles.profileAvatar}>
              {formData.avatar_url || getAvatarForRole(profile.role)}
            </Text>
          </View>
          <Text style={styles.roleText}>
            {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
          </Text>
        </View>

        <View style={styles.formSection}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.full_name}
              onChangeText={(text) => setFormData({ ...formData, full_name: text })}
              placeholder="Enter your full name"
              placeholderTextColor="#8E8E93"
            />
          </View>

          {profile.role === 'student' && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Form Level</Text>
                <View style={styles.formLevelContainer}>
                  {[1, 2, 3].map((level) => (
                    <TouchableOpacity
                      key={level}
                      style={[
                        styles.formLevelButton,
                        formData.form === level && styles.formLevelButtonActive
                      ]}
                      onPress={() => setFormData({ ...formData, form: level as 1 | 2 | 3 })}
                    >
                      <Text style={[
                        styles.formLevelText,
                        formData.form === level && styles.formLevelTextActive
                      ]}>
                        Form {level}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Contact Number</Text>
                <TextInput
                  style={styles.input}
                  value={formData.contact_number}
                  onChangeText={(text) => setFormData({ ...formData, contact_number: text })}
                  placeholder="e.g., +233 50 123 4567"
                  placeholderTextColor="#8E8E93"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>School</Text>
                <TextInput
                  style={styles.input}
                  value={formData.school}
                  onChangeText={(text) => setFormData({ ...formData, school: text })}
                  placeholder="Enter your school name"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Course</Text>
                <TextInput
                  style={styles.input}
                  value={formData.course}
                  onChangeText={(text) => setFormData({ ...formData, course: text })}
                  placeholder="e.g., General Science, Business, etc."
                  placeholderTextColor="#8E8E93"
                />
              </View>
            </>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Subject/Specialization</Text>
            <TextInput
              style={styles.input}
              value={formData.subject}
              onChangeText={(text) => setFormData({ ...formData, subject: text })}
              placeholder="e.g., Mathematics, Biology, etc."
              placeholderTextColor="#8E8E93"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Avatar Emoji</Text>
            <TextInput
              style={styles.input}
              value={formData.avatar_url}
              onChangeText={(text) => setFormData({ ...formData, avatar_url: text })}
              placeholder="Enter an emoji (e.g., 👨‍🏫, 👩‍🎓)"
              placeholderTextColor="#8E8E93"
            />
            <Text style={styles.inputHint}>
              Leave empty to use default avatar for your role
            </Text>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>Account Information</Text>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Role:</Text>
              <Text style={styles.infoValue}>
                {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Member since:</Text>
              <Text style={styles.infoValue}>
                {new Date(profile.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Last active:</Text>
              <Text style={styles.infoValue}>
                {profile.is_online ? 'Online now' : new Date(profile.last_seen).toLocaleDateString()}
              </Text>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  content: {
    flex: 1,
  },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 32,
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  profileAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F2F2F7',
    textAlign: 'center',
    fontSize: 32,
    lineHeight: 80,
  },
  roleText: {
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
  formSection: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
    backgroundColor: '#FFFFFF',
  },
  inputHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  formLevelContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  formLevelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  formLevelButtonActive: {
    borderColor: '#22592d',
    backgroundColor: '#22592d',
  },
  formLevelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
  },
  formLevelTextActive: {
    color: '#FFFFFF',
  },
  infoSection: {
    marginTop: 24,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#8E8E93',
  },
  infoValue: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#C53030',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#22592d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});