import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Users, ArrowLeft, CheckCircle } from 'lucide-react-native';
import { supabase, profileService, Class } from '@/lib/supabase';

export default function JoinClassScreen() {
  const params = useLocalSearchParams();
  const userId = params.userId as string;
  const userRole = params.role as string;

  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkExistingClass();
  }, []);

  const checkExistingClass = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.replace('/auth/signin');
        return;
      }

      const profile = await profileService.getProfile(user.id);
      if (profile?.class_id) {
        // User already has a class, redirect to main app
        Alert.alert(
          'Already in a Class',
          'You are already a member of a class and cannot switch classes.',
          [
            {
              text: 'Continue to App',
              onPress: () => router.replace('/(tabs)')
            }
          ]
        );
        return;
      }

      // User doesn't have a class, proceed to fetch available classes
      fetchAvailableClasses();
    } catch (error) {
      console.error('Error checking existing class:', error);
      fetchAvailableClasses(); // Continue with class selection as fallback
    }
  };

  const fetchAvailableClasses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const availableClasses = await profileService.getAvailableClasses();
      setClasses(availableClasses);
    } catch (error) {
      console.error('Error fetching classes:', error);
      setError('Failed to load classes. Please try again.');
      Alert.alert('Error', 'Failed to load available classes. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClass = async () => {
    if (!selectedClass) {
      Alert.alert('Error', 'Please select a class first');
      return;
    }

    try {
      setJoining(true);

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'Please sign in again');
        router.replace('/auth/signin');
        return;
      }

      // Check if the selected class is still available
      const selectedClassData = classes.find(c => c.id === selectedClass);
      
      if (!selectedClassData) {
        Alert.alert('Error', 'Selected class not found');
        return;
      }

      if (selectedClassData.is_full) {
        Alert.alert('Class Full', 'This class is already full. Please select another class.');
        await fetchAvailableClasses(); // Refresh the list
        return;
      }

      // Get or create profile
      const profile = await profileService.getProfile(user.id);
      
      if (!profile) {
        Alert.alert('Error', 'Failed to access your profile. Please try again.');
        return;
      }

      // Update profile with selected class
      await profileService.updateProfile(profile.id, { 
        class_id: selectedClass,
        role: (userRole as 'student' | 'teacher' | 'parent') || 'student'
      });

      Alert.alert(
        'Success!', 
        `You have successfully joined ${selectedClassData.name}!`,
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)')
          }
        ]
      );

    } catch (error) {
      console.error('Error joining class:', error);
      Alert.alert('Error', 'Failed to join class. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  const renderClassItem = ({ item }: { item: Class }) => {
    const isSelected = selectedClass === item.id;
    const spotsLeft = item.capacity - item.current_students;
    
    return (
      <TouchableOpacity
        style={[
          styles.classCard,
          isSelected && styles.selectedClassCard,
          item.is_full && styles.fullClassCard
        ]}
        onPress={() => !item.is_full && setSelectedClass(item.id)}
        disabled={item.is_full || joining}
      >
        <View style={styles.classHeader}>
          <View style={styles.classInfo}>
            <Text style={[
              styles.className,
              isSelected && styles.selectedClassName,
              item.is_full && styles.fullClassName
            ]}>
              {item.name}
            </Text>
            {item.description && (
              <Text style={[
                styles.classDescription,
                item.is_full && styles.fullClassDescription
              ]}>
                {item.description}
              </Text>
            )}
          </View>
          
          {isSelected && !item.is_full && (
            <CheckCircle size={24} color="#22592d" />
          )}
        </View>
        
        <View style={styles.classStats}>
          <View style={styles.statItem}>
            <Users size={16} color={item.is_full ? '#C53030' : '#8E8E93'} />
            <Text style={[
              styles.statText,
              item.is_full && styles.fullStatText
            ]}>
              {item.current_students}/{item.capacity} students
            </Text>
          </View>
          
          {item.is_full ? (
            <View style={styles.fullBadge}>
              <Text style={styles.fullBadgeText}>CLASS FULL</Text>
            </View>
          ) : (
            <Text style={styles.spotsLeft}>
              {spotsLeft} spots left
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading available classes...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        
        <Text style={styles.title}>Join a Class</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        <Text style={styles.subtitle}>
          Select a class to join. Each class has a maximum of 50 students.
        </Text>

        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity 
              style={styles.retryButton}
              onPress={fetchAvailableClasses}
            >
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={classes}
            renderItem={renderClassItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.classList}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.joinButton,
            { opacity: selectedClass && !joining ? 1 : 0.5 }
          ]}
          onPress={handleJoinClass}
          disabled={!selectedClass || joining}
        >
          {joining ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.joinButtonText}>Join Selected Class</Text>
          )}
        </TouchableOpacity>
      </View>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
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
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorText: {
    fontSize: 16,
    color: '#C53030',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#22592d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  classList: {
    paddingBottom: 20,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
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
  selectedClassCard: {
    borderColor: '#22592d',
    backgroundColor: '#f0fff0',
  },
  fullClassCard: {
    opacity: 0.6,
    borderColor: '#C53030',
    backgroundColor: '#FEE2E2',
  },
  classHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  selectedClassName: {
    color: '#22592d',
  },
  fullClassName: {
    color: '#C53030',
  },
  classDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 18,
  },
  fullClassDescription: {
    color: '#C53030',
  },
  classStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
  },
  fullStatText: {
    color: '#C53030',
  },
  spotsLeft: {
    fontSize: 14,
    color: '#22592d',
    fontWeight: '600',
  },
  fullBadge: {
    backgroundColor: '#C53030',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  fullBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  footer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  joinButton: {
    width: '100%',
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  joinButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});