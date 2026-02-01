import React, { useState } from 'react';
import { useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Calendar, Clock, Video, Users, BookOpen, ChevronRight } from 'lucide-react-native';
import { scheduleService, profileService, OnlineClass, ClassSchedule } from '@/lib/supabase';
import { analyticsService } from '@/lib/analytics';

const daysOfWeek = ['All', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function SchedulesTab() {
  const [selectedDay, setSelectedDay] = useState('All');
  const [onlineClasses, setOnlineClasses] = useState<OnlineClass[]>([]);
  const [classSchedules, setClassSchedules] = useState<ClassSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const fetchingRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (!fetchingRef.current) {
        fetchOnlineClasses();
      }
    }, [])
  );

  const fetchOnlineClasses = async () => {
    if (fetchingRef.current) return;
    
    try {
      fetchingRef.current = true;
      setLoading(true);
      setError(null);
      
      // Get user's class ID first
      const userClassId = await profileService.getCurrentUserClass();
      
      if (userClassId) {
        // Fetch class-specific schedules
        const schedulesData = await scheduleService.getClassSchedules(userClassId);
        setClassSchedules(schedulesData);
      } else {
        // Fallback to general online classes if no class assigned
        const classesData = await scheduleService.getAllOnlineClasses();
        setOnlineClasses(classesData);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
      setError('Failed to load class schedules. Please try again.');
      Alert.alert('Error', 'Failed to load class schedules. Please check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
      fetchingRef.current = false;
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchingRef.current = false;
    fetchOnlineClasses();
  }, []);

  // Create a unified format for both types of schedules
  const allSchedules = [
    ...onlineClasses.map(cls => ({
      ...cls,
      type: 'online_class' as const,
      day: cls.day.toLowerCase()
    })),
    ...classSchedules.map(schedule => ({
      id: schedule.id,
      subject: schedule.subject,
      teacher: schedule.teachers?.full_name || 'Unknown Teacher',
      time: `${schedule.start_time} - ${schedule.end_time}`,
      day: schedule.day_of_week,
      description: `Class Schedule - ${schedule.classes?.name || 'Your Class'}`,
      color: '#22592d',
      background_color: '#f0fff0',
      is_live: false,
      meeting_link: schedule.meeting_link || '',
      duration: '',
      students_count: 0,
      type: 'class_schedule' as const
    }))
  ];

  const filteredClasses = selectedDay === 'All' 
    ? allSchedules 
    : allSchedules.filter(cls => cls.day?.toLowerCase() === selectedDay.toLowerCase());
  const totalClassesToday = filteredClasses.length;

  const handleJoinClass = async (meeting_link: string, className: string) => {
    try {
      // Track class attendance
      const classData = filteredClasses.find(cls => cls.meeting_link === meeting_link);
      if (classData) {
        await analyticsService.trackClassAttendance(classData.id, 45); // Assume 45 min duration
        await analyticsService.trackScreenActivity('Schedules', 'study_session', 0, { action: 'join_class', class: className });
      }
      
      if (!meeting_link || meeting_link.trim() === '') {
        Alert.alert('Error', 'No meeting link available for this class');
        return;
      }

      // Check if the URL can be opened
      const canOpen = await Linking.canOpenURL(meeting_link);
      if (canOpen) {
        await Linking.openURL(meeting_link);
      } else {
        Alert.alert(
          'Cannot Open Link', 
          `Unable to open the meeting link for ${className}. Please check if you have the required app installed or copy the link manually: ${meeting_link}`,
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Copy Link', 
              onPress: () => {
                // Note: Clipboard functionality would require expo-clipboard
                Alert.alert('Meeting Link', meeting_link);
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error opening meeting link:', error);
      Alert.alert('Error', `Failed to join ${className}. Please try again or contact your teacher.`);
    }
  };

  const renderDaySelector = () => (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.daySelector}
      contentContainerStyle={styles.daySelectorContent}
    >
      {daysOfWeek.map((day) => (
        <TouchableOpacity
          key={day}
          style={[
            styles.dayButton,
            selectedDay === day && styles.selectedDayButton
          ]}
          onPress={() => setSelectedDay(day)}
        >
          <Text style={[
            styles.dayButtonText,
            selectedDay === day && styles.selectedDayButtonText
          ]}>
            {day}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderClassItem = ({ item }: { item: OnlineClass }) => (
    <TouchableOpacity 
      style={[styles.classCard, { backgroundColor: item.background_color }]}
      onPress={() => handleJoinClass(item.meeting_link, item.subject)}
    >
      <View style={styles.classHeader}>
        <View style={styles.classInfo}>
          <Text style={styles.subjectName}>{item.subject}</Text>
          <Text style={styles.teacherName}>with {item.teacher}</Text>
        </View>
        
        {item.is_live && (
          <View style={styles.liveBadge}>
            <View style={styles.liveIndicator} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
        )}
      </View>
      
      <Text style={styles.classDescription}>{item.description}</Text>
      
      <View style={styles.classDetails}>
        <View style={styles.detailItem}>
          <Clock size={16} color={item.color} />
          <Text style={styles.detailText}>{item.time}</Text>
        </View>
        
        <View style={styles.detailItem}>
          <Video size={16} color={item.color} />
          <Text style={styles.detailText}>{item.duration}</Text>
        </View>
        

      </View>
      
      {item.meeting_link && item.meeting_link.trim() !== '' && (
        <View style={styles.joinButton}>
          <Text style={[styles.joinButtonText, { color: item.color }]}>
            Join Class
          </Text>
          <ChevronRight size={16} color={item.color} />
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Class Schedule</Text>
          <Text style={styles.subtitle}>Your weekly online classes</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading class schedules...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Class Schedule</Text>
          <Text style={styles.subtitle}>Your weekly online classes</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchOnlineClasses}>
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
          <Text style={styles.title}>Class Schedule</Text>
          <Text style={styles.subtitle}>Your weekly online classes</Text>
        </View>

        {renderDaySelector()}

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalClassesToday}</Text>
            <Text style={styles.statLabel}>
              {selectedDay === 'All' ? 'Total Classes' : `Classes on ${selectedDay}`}
            </Text>
          </View>
        </View>

        <View style={styles.classesContainer}>
          {filteredClasses.length > 0 ? (
            filteredClasses.map((item) => (
              <View key={item.id}>
                {renderClassItem({ item })}
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Calendar size={48} color="#8E8E93" />
              <Text style={styles.emptyTitle}>No classes scheduled</Text>
              <Text style={styles.emptyText}>
                {selectedDay === 'All' 
                  ? 'No classes have been scheduled yet' 
                  : `No classes scheduled for ${selectedDay}`
                }
              </Text>
            </View>
          )}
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
  header: {
    paddingHorizontal: 20,
    paddingTop: 170,
    paddingBottom: 8,
    backgroundColor: '#22592d',
    marginTop: -150,
  },
  headerWithSafeArea: {
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  daySelector: {
    backgroundColor: '#22592d',
    paddingVertical: 16,
  },
  daySelectorContent: {
    paddingHorizontal: 20,
  },
  dayButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 12,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
  },
  selectedDayButton: {
    backgroundColor: '#22592d',
  },
  dayButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },
  selectedDayButtonText: {
    color: '#FFFFFF',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#22592d',
    marginBottom: 8,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  classesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  classCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  classInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  teacherName: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C53030',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  liveIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginRight: 6,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  classDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  classDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 12,
    color: '#666666',
    marginLeft: 6,
    fontWeight: '500',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  joinButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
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
});