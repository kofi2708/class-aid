import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { User, Phone } from 'lucide-react-native';
import { reachoutService, profileService, Teacher, ClassWhatsappGroup } from '@/lib/supabase';
import { analyticsService } from '@/lib/analytics';

export default function ReachoutTab() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classGroups, setClassGroups] = useState<ClassWhatsappGroup[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const fetchingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!fetchingRef.current) {
        // Track reachout screen activity
        analyticsService.trackScreenActivity('Reachout', 'study_session', 0);
        fetchReachoutData();
      }
    }, [])
  );

  const fetchReachoutData = async () => {
    if (fetchingRef.current) return;
    
    try {
      fetchingRef.current = true;
      setLoading(true);
      setError(null);
      
      // Get user's class ID first
      const userClassId = await profileService.getCurrentUserClass();
      
      if (userClassId) {
        // Fetch class-specific teachers and groups
        const [teachersData, groupsData] = await Promise.all([
          reachoutService.getClassTeachers(userClassId),
          reachoutService.getClassWhatsAppGroups(userClassId)
        ]);
        
        setTeachers(teachersData);
        setClassGroups(groupsData);
      } else {
        // Fallback to all teachers if no class assigned
        const teachersData = await reachoutService.getAllTeachers();
        setTeachers(teachersData);
      }
    } catch (error) {
      console.error('Error fetching reachout data:', error);
      setError('Failed to load teachers. Please try again.');
      Alert.alert('Error', 'Failed to load teachers. Please check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
      fetchingRef.current = false;
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchingRef.current = false;
    fetchReachoutData();
  }, []);

  const handleWhatsAppContact = async (whatsappLink: string, teacherName: string) => {
    try {
      // If whatsapp_link is provided from database, use it directly
      // Otherwise, fall back to constructing from phone number
      let whatsappUrl = whatsappLink;
      
      // If link doesn't start with http, assume it's a phone number and construct the link
      if (!whatsappUrl.startsWith('http')) {
        const message = encodeURIComponent(`Hello ${teacherName}, I'm a student from Ceduaid School. I would like to ask about your subject.`);
        whatsappUrl = `https://wa.me/${whatsappUrl.replace(/[^0-9]/g, '')}?text=${message}`;
      }
      
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        Alert.alert('Error', 'WhatsApp is not installed on your device');
      }
    } catch (error) {
      console.error('Error opening WhatsApp:', error);
      Alert.alert('Error', 'Failed to open WhatsApp. Please try again.');
    }
  };

  const renderTeacher = (teacher: Teacher) => {
    // Use the new phone field if available, otherwise fall back to whatsapp_number
    const displayPhone = teacher.phone || teacher.whatsapp_number;
    // Use the new whatsapp link if available, otherwise fall back to whatsapp_number
    const whatsappLink = teacher.whatsapp || teacher.whatsapp_number;
    
    return (
      <TouchableOpacity
        key={teacher.id}
        style={styles.teacherCard}
        onPress={() => whatsappLink && handleWhatsAppContact(whatsappLink, teacher.name)}
        disabled={!whatsappLink}
      >
        <View style={styles.teacherContent}>
          <View style={styles.teacherHeader}>
            <View style={styles.teacherMainInfo}>
              <View style={styles.teacherDetails}>
                <Text style={styles.teacherName}>{teacher.name}</Text>
                <Text style={styles.teacherSubject}>{teacher.subject}</Text>
              </View>
            </View>
            
            <View style={styles.teacherActions}>
              <View style={[
                styles.statusIndicator,
                { backgroundColor: teacher.is_online ? '#38A169' : '#64748B' }
              ]}>
                <Text style={styles.statusText}>
                  {teacher.is_online ? 'Online' : 'Offline'}
                </Text>
              </View>
            </View>
          </View>
          
          <Text style={styles.teacherDescription}>{teacher.description}</Text>
          
          <View style={styles.teacherFooter}>
            {displayPhone && (
              <View style={styles.phoneContainer}>
                <Phone size={16} color="#8E8E93" />
                <Text style={styles.phoneNumber}>{displayPhone}</Text>
              </View>
            )}
            
            {whatsappLink && (
              <TouchableOpacity 
                style={styles.whatsappButton}
                onPress={() => handleWhatsAppContact(whatsappLink, teacher.name)}
              >
                <Phone size={18} color="#25D366" />
                <Text style={styles.whatsappButtonText}>Chat on WhatsApp</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reachout</Text>
          <Text style={styles.headerSubtitle}>Connect with your teachers</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading teachers...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reachout</Text>
          <Text style={styles.headerSubtitle}>Connect with your teachers</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchReachoutData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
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
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Reachout</Text>
          <Text style={styles.headerSubtitle}>Connect with your teachers</Text>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Available Teachers</Text>
              <Text style={styles.sectionDescription}>
                Contact any teacher directly via WhatsApp for academic support
              </Text>
            </View>
          
            <View style={styles.teachersList}>
              {teachers.length > 0 ? (
                teachers.map(renderTeacher)
              ) : (
                <View style={styles.emptyContainer}>
                  <User size={48} color="#8E8E93" />
                  <Text style={styles.emptyTitle}>No teachers available</Text>
                  <Text style={styles.emptyText}>No teachers have been added to the system yet. Contact your administrator.</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              💡 Tip: Be respectful and professional when contacting teachers. 
              Use appropriate greetings and clearly state your questions.
            </Text>
          </View>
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
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#C53030',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: '#22592d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#22592d',
    paddingHorizontal: 20,
    paddingTop: 170,
    paddingBottom: 20,
    marginTop: -150,
  },
  headerWithSafeArea: {
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 16,
    color: '#8E8E93',
    lineHeight: 22,
  },
  teachersList: {
    gap: 16,
  },
  teacherCard: {
    backgroundColor: '#FFFFFF',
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
  teacherContent: {
    gap: 16,
  },
  teacherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  teacherMainInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  teacherDetails: {
    flex: 1,
  },
  teacherName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  teacherSubject: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22592d',
    marginBottom: 6,
  },
  groupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  groupText: {
    fontSize: 13,
    color: '#666666',
    fontWeight: '500',
  },
  teacherDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  teacherActions: {
    alignItems: 'center',
  },
  statusIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  teacherFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  phoneNumber: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D36615',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  whatsappButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#25D366',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    padding: 20,
    paddingTop: 0,
  },
  footerText: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});