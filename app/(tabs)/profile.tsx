import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { GraduationCap, BookOpen, Calendar, Settings, CreditCard as Edit3, LogOut, ChevronRight, Target, Clock, Star, Camera } from 'lucide-react-native';
import { supabase, profileService, Profile } from '@/lib/supabase';
import { analyticsService } from '@/lib/analytics';

export default function ProfileTab() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const loadingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!loadingRef.current) {
        // Track profile screen activity
        analyticsService.trackScreenActivity('Profile', 'profile_updated', 0);
        loadProfile();
      }
    }, [])
  );

  const loadProfile = async () => {
    if (loadingRef.current) return;
    
    try {
      loadingRef.current = true;
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.log('No authenticated user found');
        router.replace('/auth/signin');
        return;
      }

      console.log('Authenticated user ID:', user.id);
      
      const { data: profileData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Profile query error:', error);
        throw error;
      }

      if (!profileData) {
        console.log('Profile data is null, showing setup UI');
        setProfile(null);
        return;
      }

      console.log('Profile loaded successfully:', profileData);
      setProfile(profileData);

    } catch (error) {
      console.error('Error loading profile:', error);
      
      if (error instanceof Error && error.message?.includes('JWT')) {
        Alert.alert('Session Expired', 'Please sign in again', [
          { text: 'OK', onPress: () => router.replace('/auth/signin') }
        ]);
      } else {
        Alert.alert('Error', `Failed to load profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      loadingRef.current = false;
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadingRef.current = false;
    loadProfile();
  }, []);

  const performSignOut = async () => {
    try {
      console.log('🔴 Starting sign out process...');
      
      // 1. Clear local state immediately
      setProfile(null);
      
      // 2. Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('🔴 Sign out error:', error);
      } else {
        console.log('🔴 Successfully signed out from Supabase');
      }
      
      // 3. Always navigate to auth screen regardless of signout result
      console.log('🔴 Navigating to auth screen...');
      router.replace('/auth/signin');
      
      // 4. Backup navigation in case the first one doesn't work
      setTimeout(() => {
        try {
          router.replace('/auth/signin');
        } catch (navError) {
          console.error('🔴 Backup navigation failed:', navError);
        }
      }, 500);
      
    } catch (error) {
      console.error('🔴 Unexpected sign out error:', error);
      // Fallback: always try to navigate to auth screen
      router.replace('/auth/signin');
    }
  };

  const handleSignOut = async () => {
    console.log('🔴 SIGN OUT BUTTON PRESSED - handleSignOut called');
    console.log('🔴 Platform:', Platform.OS);
    
    // For web, use window.confirm instead of Alert.alert
    if (Platform.OS === 'web') {
      console.log('🔴 Using web confirmation dialog...');
      const confirmed = window.confirm('Are you sure you want to sign out of Ceduaid School?');
      console.log('🔴 Web confirmation result:', confirmed);
      
      if (confirmed) {
        console.log('🔴 User confirmed signout on web');
        performSignOut();
      } else {
        console.log('🔴 User cancelled signout on web');
      }
    } else {
      // For mobile, use Alert.alert
      console.log('🔴 Using mobile Alert dialog...');
      Alert.alert(
        'Sign Out',
        'Are you sure you want to sign out of Ceduaid School?',
        [
          { 
            text: 'Cancel', 
            style: 'cancel',
            onPress: () => console.log('🔴 User cancelled signout')
          },
          {
            text: 'Sign Out',
            style: 'destructive',
            onPress: () => {
              console.log('🔴 User confirmed signout');
              performSignOut();
            }
          }
        ]
      );
    }
  };

  const handleEditProfile = () => {
    if (profile) {
      router.push('/profile/edit' as any);
    }
  };

  const handleMySchedule = () => {
    router.push('/(tabs)/schedules');
  };

  const handleLearningProgress = () => {
    router.push('/learning/progress' as any);
  };


  const handleAccountSettings = () => {
    // Navigate to account settings screen (would need to be created)
    Alert.alert('Coming Soon', 'Account settings will be available soon!');
  };

  const handlePreferences = () => {
    // Navigate to preferences screen (would need to be created)
    Alert.alert('Coming Soon', 'Preferences will be available soon!');
  };

  const handleStudyReminders = () => {
    router.push('/study/reminders' as any);
  };

  const handleStudyNotes = () => {
    router.push('/study/notes' as any);
  };

  const handleChangeAvatar = () => {
    if (!profile) return;

    Alert.alert(
      'Change Avatar',
      'Choose an emoji for your avatar',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Student 👩‍🎓',
          onPress: () => updateAvatar('👩‍🎓')
        },
        {
          text: 'Teacher 👩‍🏫',
          onPress: () => updateAvatar('👩‍🏫')
        },
        {
          text: 'Parent 👨‍👩‍👧‍👦',
          onPress: () => updateAvatar('👨‍👩‍👧‍👦')
        },
        {
          text: 'Custom',
          onPress: () => promptCustomAvatar()
        }
      ]
    );
  };

  const updateAvatar = async (newAvatar: string) => {
    if (!profile) return;

    try {
      await profileService.updateProfile(profile.id, {
        avatar_url: newAvatar
      });
      
      setProfile(prev => prev ? { ...prev, avatar_url: newAvatar } : null);
      Alert.alert('Success', 'Avatar updated successfully!');
    } catch (error) {
      console.error('Error updating avatar:', error);
      Alert.alert('Error', 'Failed to update avatar');
    }
  };

  const promptCustomAvatar = () => {
    Alert.prompt(
      'Custom Avatar',
      'Enter an emoji for your avatar:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Update',
          onPress: (text?: string) => {
            if (text && text.trim()) {
              updateAvatar(text.trim());
            }
          }
        }
      ],
      'plain-text',
      '😊'
    );
  };

  const openCeduaidWebsite = async () => {
    try {
      const url = 'https://ceduaid.com';
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open website');
      }
    } catch (error) {
      console.error('Error opening website:', error);
      Alert.alert('Error', 'Failed to open website');
    }
  };

  const getAvatarForRole = (role: string) => {
    switch (role) {
      case 'teacher': return '👩‍🏫';
      case 'student': return '👩‍🎓';
      case 'parent': return '👨‍👩‍👧‍👦';
      default: return '🎓';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'teacher': return '#38A169';
      case 'student': return '#22592d';
      case 'parent': return '#D4A012';
      default: return '#64748B';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <GraduationCap size={48} color="#22592d" />
          <ActivityIndicator size="large" color="#22592d" style={styles.loader} />
          <Text style={styles.loadingText}>Loading your academic profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.setupContainer}>
          <View style={styles.setupContent}>
            <GraduationCap size={64} color="#22592d" />
            <Text style={styles.setupTitle}>Complete Your Academic Profile</Text>
            <Text style={styles.setupSubtitle}>
              Set up your profile to access personalized learning content, connect with teachers, and track your academic progress
            </Text>
            <TouchableOpacity 
              style={styles.setupButton} 
              onPress={() => router.push('/auth/setup-profile')}
            >
              <Text style={styles.setupButtonText}>Set Up Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFFFFF"
            colors={['#FFFFFF']}
            progressBackgroundColor="#22592d"
            progressViewOffset={50}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>My Profile</Text>
            <Text style={styles.headerSubtitle}>Ceduaid School</Text>
          </View>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatar}>
                {profile.avatar_url || getAvatarForRole(profile.role)}
              </Text>
              <TouchableOpacity style={styles.editAvatarButton}>
                <Edit3 size={12} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.full_name}</Text>
              <View style={[styles.roleBadge, { backgroundColor: `${getRoleColor(profile.role)}15` }]}>
                <Text style={[styles.roleText, { color: getRoleColor(profile.role) }]}>
                  {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                </Text>
              </View>
              {profile.subject && (
                <Text style={styles.subjectText}>📚 {profile.subject}</Text>
              )}
            </View>

            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => router.push('/profile/edit' as any)}
            >
              <Edit3 size={16} color="#22592d" />
            </TouchableOpacity>
          </View>

          <View style={styles.statusContainer}>
            <Text style={styles.memberSince}>
              Member since {formatDate(profile.created_at)}
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsCard}>
          <Text style={styles.actionsTitle}>Quick Actions</Text>
          
          <TouchableOpacity style={styles.actionItem} onPress={handleMySchedule}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#22592d15' }]}>
                <Calendar size={20} color="#22592d" />
              </View>
              <View>
                <Text style={styles.actionTitle}>My Schedule</Text>
                <Text style={styles.actionSubtitle}>View upcoming classes and assignments</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#C7C7CC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={handleLearningProgress}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#38A16915' }]}>
                <Target size={20} color="#38A169" />
              </View>
              <View>
                <Text style={styles.actionTitle}>Learning Progress</Text>
                <Text style={styles.actionSubtitle}>Track your academic achievements</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#C7C7CC" />
          </TouchableOpacity>


          <TouchableOpacity style={styles.actionItem} onPress={handleStudyReminders}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#D4A01215' }]}>
                <Clock size={20} color="#D4A012" />
              </View>
              <View>
                <Text style={styles.actionTitle}>Study Reminders</Text>
                <Text style={styles.actionSubtitle}>Set up personalized study notifications</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#C7C7CC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem} onPress={handleStudyNotes}>
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, { backgroundColor: '#9333EA15' }]}>
                <BookOpen size={20} color="#9333EA" />
              </View>
              <View>
                <Text style={styles.actionTitle}>Study Notes</Text>
                <Text style={styles.actionSubtitle}>Create and manage your study notes</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        {/* Sign Out */}
        <View style={styles.signOutCard}>
          <TouchableOpacity 
            style={styles.signOutButton} 
            onPress={handleSignOut}
            activeOpacity={0.7}
          >
            <LogOut size={20} color="#C53030" />
            <Text style={styles.signOutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity onPress={openCeduaidWebsite}>
            <Text style={[styles.footerText, { color: '#22592d' }]}>
              Ceduaid School • Science & Math in Industry
            </Text>
          </TouchableOpacity>
          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#22592d',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loader: {
    marginVertical: 16,
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
  setupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  setupContent: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 40,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    maxWidth: 320,
  },
  setupTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginTop: 20,
    marginBottom: 12,
    textAlign: 'center',
  },
  setupSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  setupButton: {
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    width: '100%',
  },
  setupButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 170,
    paddingBottom: 20,
    backgroundColor: '#22592d',
    marginTop: -150,
  },
  headerWithSafeArea: {
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    marginTop: 2,
  },
  settingsButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F2F2F7',
    textAlign: 'center',
    fontSize: 28,
    lineHeight: 64,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#22592d',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 6,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 6,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  subjectText: {
    fontSize: 14,
    color: '#666666',
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#22592d15',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  memberSince: {
    fontSize: 12,
    color: '#8E8E93',
  },
  actionsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  adminCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#D4A012',
  },
  adminTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#D4A012',
    marginBottom: 16,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
  },
  settingsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: 16,
    color: '#000000',
    marginLeft: 12,
  },
  signOutCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  signOutText: {
    fontSize: 16,
    color: '#C53030',
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 4,
  },
  versionText: {
    fontSize: 12,
    color: '#ffffff',
  },
});