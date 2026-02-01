import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, TrendingUp, TrendingDown, ChartBar as BarChart3, ChartPie as PieChart, Calendar, Clock, Target, Award, BookOpen, Brain, Zap, Users, Video, CircleCheck as CheckCircle } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { analyticsService } from '@/lib/analytics';

const { width } = Dimensions.get('window');

interface PerformanceData {
  summary: {
    attendanceRate: number;
    totalStudyTimeMinutes: number;
    videosCompleted: number;
    totalVideos: number;
    currentStreak: number;
    studyDaysThisWeek: number;
  };
  classAnalytics: {
    attendedClasses: number;
    missedClasses: number;
    attendanceTrend: number; // percentage change from last week
    weeklyAttendance: { day: string; attended: boolean }[];
  };
  videoAnalytics: {
    totalWatchTime: number;
    completionRate: number;
    averageWatchDuration: number;
    videosWatched: number;
    totalAvailableVideos: number;
  };
  subjectPerformance: {
    subject: string;
    timeSpent: number;
    attendanceRate: number;
    videosWatched: number;
    color: string;
  }[];
  timeDistribution: {
    classes: number;
    videos: number;
    other: number;
  };
  insights: string[];
}

export default function PerformanceAnalyticsScreen() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PerformanceData | null>(null);

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'Please sign in to view your analytics');
        router.back();
        return;
      }

      // Get analytics summary
      const summary = await analyticsService.getAnalyticsSummary();
      const insights = await analyticsService.getAIInsights();

      // Mock performance data (in real app, this would come from your analytics service)
      const performanceData: PerformanceData = {
        summary: {
          attendanceRate: summary.attendancePercentage,
          totalStudyTimeMinutes: summary.totalAppUsageMinutes,
          videosCompleted: summary.totalVideosWatched,
          totalVideos: Math.max(summary.totalVideosWatched + 8, 20), // Mock total available
          currentStreak: summary.currentStreaks.find(s => s.streak_type === 'daily_activity')?.current_streak || 0,
          studyDaysThisWeek: summary.weeklyActivity.filter(day => day.minutes > 0).length,
        },
        classAnalytics: {
          attendedClasses: summary.totalClassesJoined,
          missedClasses: Math.max(summary.totalClassesAvailable - summary.totalClassesJoined, 0),
          attendanceTrend: Math.random() > 0.5 ? 15 : -8, // Mock trend
          weeklyAttendance: summary.weeklyActivity.map(day => ({
            day: day.day,
            attended: day.minutes > 30 // Consider attended if more than 30 min activity
          })),
        },
        videoAnalytics: {
          totalWatchTime: summary.totalVideoWatchTime,
          completionRate: summary.totalVideosWatched > 0 ? Math.round((summary.totalVideosWatched / Math.max(summary.totalVideosWatched + 5, 15)) * 100) : 0,
          averageWatchDuration: summary.totalVideosWatched > 0 ? Math.round(summary.totalVideoWatchTime / summary.totalVideosWatched) : 0,
          videosWatched: summary.totalVideosWatched,
          totalAvailableVideos: Math.max(summary.totalVideosWatched + 8, 20),
        },
        subjectPerformance: [
          { subject: 'Mathematics', timeSpent: 120, attendanceRate: 90, videosWatched: 5, color: '#22592d' },
          { subject: 'Science', timeSpent: 80, attendanceRate: 65, videosWatched: 3, color: '#38A169' },
          { subject: 'Physics', timeSpent: 60, attendanceRate: 75, videosWatched: 2, color: '#C53030' },
          { subject: 'Chemistry', timeSpent: 45, attendanceRate: 55, videosWatched: 1, color: '#AF52DE' },
        ],
        timeDistribution: {
          classes: 40,
          videos: 35,
          other: 25,
        },
        insights: insights,
      };

      setData(performanceData);

    } catch (error) {
      console.error('Error loading performance data:', error);
      Alert.alert('Error', 'Failed to load your performance analytics');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const renderSummaryCards = () => {
    if (!data) return null;

    return (
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <Target size={20} color="#22592d" />
            <Text style={styles.cardTitle}>Attendance Rate</Text>
          </View>
          <Text style={styles.cardValue}>{data.summary.attendanceRate}%</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${data.summary.attendanceRate}%`, backgroundColor: '#22592d' }]} />
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <Clock size={20} color="#38A169" />
            <Text style={styles.cardTitle}>Study Time</Text>
          </View>
          <Text style={styles.cardValue}>{formatTime(data.summary.totalStudyTimeMinutes)}</Text>
          <Text style={styles.cardSubtitle}>This week</Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.cardHeader}>
            <Video size={20} color="#D4A012" />
            <Text style={styles.cardTitle}>Videos</Text>
          </View>
          <Text style={styles.cardValue}>{data.summary.videosCompleted}/{data.summary.totalVideos}</Text>
          <View style={styles.progressBar}>
            <View style={[
              styles.progressFill, 
              { 
                width: `${(data.summary.videosCompleted / data.summary.totalVideos) * 100}%`, 
                backgroundColor: '#D4A012' 
              }
            ]} />
          </View>
        </View>
      </View>
    );
  };

  const renderStreakTracker = () => {
    if (!data) return null;

    return (
      <View style={styles.streakCard}>
        <View style={styles.streakHeader}>
          <Zap size={20} color="#D4A012" />
          <Text style={styles.streakTitle}>Weekly Streak Tracker</Text>
        </View>
        
        <View style={styles.streakContent}>
          <View style={styles.streakBadge}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakNumber}>{data.summary.currentStreak}</Text>
            <Text style={styles.streakLabel}>Day Streak</Text>
          </View>
          
          <View style={styles.weeklyProgress}>
            <Text style={styles.weeklyText}>
              You studied {data.summary.studyDaysThisWeek}/7 days this week
            </Text>
            <View style={styles.dayIndicators}>
              {data.classAnalytics.weeklyAttendance.map((day, index) => (
                <View key={index} style={[
                  styles.dayIndicator,
                  { backgroundColor: day.attended ? '#38A169' : '#F2F2F7' }
                ]}>
                  <Text style={[
                    styles.dayText,
                    { color: day.attended ? '#FFFFFF' : '#8E8E93' }
                  ]}>
                    {day.day}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  };

  const renderClassAnalytics = () => {
    if (!data) return null;

    const total = data.classAnalytics.attendedClasses + data.classAnalytics.missedClasses;
    const attendedPercentage = total > 0 ? (data.classAnalytics.attendedClasses / total) * 100 : 0;

    return (
      <View style={styles.analyticsCard}>
        <View style={styles.analyticsHeader}>
          <Users size={20} color="#22592d" />
          <Text style={styles.analyticsTitle}>Class Analytics</Text>
        </View>
        
        <View style={styles.donutContainer}>
          <View style={styles.donutChart}>
            <View style={styles.donutCenter}>
              <Text style={styles.donutValue}>{Math.round(attendedPercentage)}%</Text>
              <Text style={styles.donutLabel}>Attended</Text>
            </View>
          </View>
          
          <View style={styles.donutLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#22592d' }]} />
              <Text style={styles.legendText}>Attended ({data.classAnalytics.attendedClasses})</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#C53030' }]} />
              <Text style={styles.legendText}>Missed ({data.classAnalytics.missedClasses})</Text>
            </View>
          </View>
        </View>

        <View style={styles.trendContainer}>
          {data.classAnalytics.attendanceTrend >= 0 ? (
            <TrendingUp size={16} color="#38A169" />
          ) : (
            <TrendingDown size={16} color="#C53030" />
          )}
          <Text style={[
            styles.trendText,
            { color: data.classAnalytics.attendanceTrend >= 0 ? '#38A169' : '#C53030' }
          ]}>
            {Math.abs(data.classAnalytics.attendanceTrend)}% vs last week
          </Text>
        </View>
      </View>
    );
  };

  const renderVideoAnalytics = () => {
    if (!data) return null;

    return (
      <View style={styles.analyticsCard}>
        <View style={styles.analyticsHeader}>
          <Video size={20} color="#D4A012" />
          <Text style={styles.analyticsTitle}>Video Analytics</Text>
        </View>
        
        <View style={styles.videoStats}>
          <View style={styles.videoStat}>
            <Text style={styles.videoStatValue}>{formatTime(data.videoAnalytics.totalWatchTime)}</Text>
            <Text style={styles.videoStatLabel}>Total Watch Time</Text>
          </View>
          
          <View style={styles.videoStat}>
            <Text style={styles.videoStatValue}>{data.videoAnalytics.completionRate}%</Text>
            <Text style={styles.videoStatLabel}>Completion Rate</Text>
          </View>
          
          <View style={styles.videoStat}>
            <Text style={styles.videoStatValue}>{formatTime(data.videoAnalytics.averageWatchDuration)}</Text>
            <Text style={styles.videoStatLabel}>Avg Duration</Text>
          </View>
        </View>

        <View style={styles.completionProgress}>
          <Text style={styles.completionText}>
            {data.videoAnalytics.videosWatched}/{data.videoAnalytics.totalAvailableVideos} videos completed
          </Text>
          <View style={styles.progressBar}>
            <View style={[
              styles.progressFill,
              { 
                width: `${(data.videoAnalytics.videosWatched / data.videoAnalytics.totalAvailableVideos) * 100}%`,
                backgroundColor: '#D4A012'
              }
            ]} />
          </View>
        </View>
      </View>
    );
  };

  const renderSubjectPerformance = () => {
    if (!data) return null;

    const maxTime = Math.max(...data.subjectPerformance.map(s => s.timeSpent));

    return (
      <View style={styles.analyticsCard}>
        <View style={styles.analyticsHeader}>
          <BookOpen size={20} color="#AF52DE" />
          <Text style={styles.analyticsTitle}>Subject Performance</Text>
        </View>
        
        {data.subjectPerformance.map((subject, index) => (
          <View key={index} style={styles.subjectRow}>
            <View style={styles.subjectInfo}>
              <Text style={styles.subjectName}>{subject.subject}</Text>
              <Text style={styles.subjectTime}>{formatTime(subject.timeSpent)}</Text>
            </View>
            
            <View style={styles.subjectMetrics}>
              <View style={styles.subjectBar}>
                <View style={[
                  styles.subjectBarFill,
                  { 
                    width: `${(subject.timeSpent / maxTime) * 100}%`,
                    backgroundColor: subject.color
                  }
                ]} />
              </View>
              <Text style={styles.subjectAttendance}>{subject.attendanceRate}%</Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  const renderTimeDistribution = () => {
    if (!data) return null;

    const total = data.timeDistribution.classes + data.timeDistribution.videos + data.timeDistribution.other;

    return (
      <View style={styles.analyticsCard}>
        <View style={styles.analyticsHeader}>
          <PieChart size={20} color="#38A169" />
          <Text style={styles.analyticsTitle}>Time Distribution</Text>
        </View>
        
        <View style={styles.distributionContainer}>
          <View style={styles.distributionItem}>
            <View style={[styles.distributionColor, { backgroundColor: '#22592d' }]} />
            <Text style={styles.distributionLabel}>Classes</Text>
            <Text style={styles.distributionValue}>{Math.round((data.timeDistribution.classes / total) * 100)}%</Text>
          </View>
          
          <View style={styles.distributionItem}>
            <View style={[styles.distributionColor, { backgroundColor: '#D4A012' }]} />
            <Text style={styles.distributionLabel}>Videos</Text>
            <Text style={styles.distributionValue}>{Math.round((data.timeDistribution.videos / total) * 100)}%</Text>
          </View>
          
          <View style={styles.distributionItem}>
            <View style={[styles.distributionColor, { backgroundColor: '#8E8E93' }]} />
            <Text style={styles.distributionLabel}>Other</Text>
            <Text style={styles.distributionValue}>{Math.round((data.timeDistribution.other / total) * 100)}%</Text>
          </View>
        </View>
      </View>
    );
  };

  const renderInsights = () => {
    if (!data) return null;

    return (
      <View style={styles.insightsCard}>
        <View style={styles.insightsHeader}>
          <Brain size={20} color="#9333EA" />
          <Text style={styles.insightsTitle}>AI Performance Insights</Text>
        </View>
        
        {data.insights.map((insight, index) => (
          <View key={index} style={styles.insightItem}>
            <View style={styles.insightBullet} />
            <Text style={styles.insightText}>{insight}</Text>
          </View>
        ))}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Performance Analytics</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Analyzing your performance...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Performance Analytics</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No analytics data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Performance Analytics</Text>
        </View>

        {renderSummaryCards()}
        {renderStreakTracker()}
        {renderClassAnalytics()}
        {renderVideoAnalytics()}
        {renderSubjectPerformance()}
        {renderTimeDistribution()}
        {renderInsights()}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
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
  },
  summaryContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 6,
  },
  cardValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#F2F2F7',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  streakCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  streakTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  streakContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  streakBadge: {
    alignItems: 'center',
    backgroundColor: '#D4A01215',
    borderRadius: 16,
    padding: 16,
  },
  streakEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  streakNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#D4A012',
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 12,
    color: '#D4A012',
    fontWeight: '600',
  },
  weeklyProgress: {
    flex: 1,
  },
  weeklyText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 12,
  },
  dayIndicators: {
    flexDirection: 'row',
    gap: 8,
  },
  dayIndicator: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayText: {
    fontSize: 10,
    fontWeight: '600',
  },
  analyticsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  analyticsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  analyticsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  donutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  donutChart: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 12,
    borderColor: '#22592d',
    borderRightColor: '#C53030',
    borderBottomColor: '#C53030',
    justifyContent: 'center',
    alignItems: 'center',
  },
  donutCenter: {
    alignItems: 'center',
  },
  donutValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
  },
  donutLabel: {
    fontSize: 10,
    color: '#8E8E93',
  },
  donutLegend: {
    flex: 1,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 14,
    color: '#666666',
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 6,
  },
  trendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  videoStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  videoStat: {
    alignItems: 'center',
  },
  videoStatValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#D4A012',
    marginBottom: 4,
  },
  videoStatLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  completionProgress: {
    marginTop: 16,
  },
  completionText: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
  },
  subjectRow: {
    marginBottom: 16,
  },
  subjectInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  subjectTime: {
    fontSize: 14,
    color: '#666666',
  },
  subjectMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  subjectBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  subjectBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  subjectAttendance: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    minWidth: 32,
  },
  distributionContainer: {
    gap: 12,
  },
  distributionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  distributionColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  distributionLabel: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
  },
  distributionValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
  },
  insightsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 32,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  insightBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#9333EA',
    marginTop: 8,
    marginRight: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
    lineHeight: 20,
  },
});