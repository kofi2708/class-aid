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
import { ArrowLeft, TrendingUp, Calendar, Clock, Award, BookOpen, Video, Users, Target, Zap, Star, Trophy, Brain, ChevronRight } from 'lucide-react-native';
import { analyticsService, AnalyticsSummary } from '@/lib/analytics';

const { width } = Dimensions.get('window');

export default function LearningProgressScreen() {
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [insights, setInsights] = useState<string[]>([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      
      const [analyticsData, aiInsights] = await Promise.all([
        analyticsService.getAnalyticsSummary(),
        analyticsService.getAIInsights()
      ]);
      
      setAnalytics(analyticsData);
      setInsights(aiInsights);
    } catch (error) {
      console.error('Error loading analytics:', error);
      Alert.alert('Error', 'Failed to load your learning analytics');
    } finally {
      setLoading(false);
    }
  };

  const renderProgressBar = (percentage: number, color: string = '#22592d') => (
    <View style={styles.progressBarContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${Math.min(percentage, 100)}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.progressText}>{percentage}%</Text>
    </View>
  );

  const renderChart = (data: { day: string; minutes: number }[]) => {
    const maxMinutes = Math.max(...data.map(d => d.minutes), 1);
    const chartHeight = 120;
    
    return (
      <View style={styles.chartContainer}>
        <View style={styles.chart}>
          {data.map((item, index) => (
            <View key={index} style={styles.barContainer}>
              <View style={styles.barWrapper}>
                <View 
                  style={[
                    styles.bar, 
                    { 
                      height: (item.minutes / maxMinutes) * chartHeight,
                      backgroundColor: item.minutes > 0 ? '#22592d' : '#F2F2F7'
                    }
                  ]} 
                />
              </View>
              <Text style={styles.barLabel}>{item.day}</Text>
              <Text style={styles.barValue}>{item.minutes}m</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  const getStreakEmoji = (streakType: string) => {
    switch (streakType) {
      case 'daily_activity': return '🔥';
      case 'class_attendance': return '📚';
      case 'video_watching': return '📹';
      default: return '⚡';
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Learning Analytics</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Analyzing your learning journey...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!analytics) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Learning Analytics</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Unable to load analytics data</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadAnalytics}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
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
          <Text style={styles.headerTitle}>Learning Analytics</Text>
        </View>

        {/* Hero Stats */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Your Learning Journey</Text>
          <Text style={styles.heroSubtitle}>Smart insights powered by your activity</Text>
          
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>{analytics.totalAppUsageMinutes}</Text>
              <Text style={styles.heroStatLabel}>Minutes This Week</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>{analytics.totalClassesJoined}</Text>
              <Text style={styles.heroStatLabel}>Classes Joined</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatNumber}>{analytics.totalVideosWatched}</Text>
              <Text style={styles.heroStatLabel}>Videos Watched</Text>
            </View>
          </View>
        </View>

        {/* Key Metrics */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Users size={20} color="#22592d" />
              <Text style={styles.metricTitle}>Class Attendance</Text>
            </View>
            <Text style={styles.metricValue}>{analytics.attendancePercentage}%</Text>
            {renderProgressBar(analytics.attendancePercentage, '#22592d')}
            <Text style={styles.metricSubtitle}>
              {analytics.totalClassesJoined} of {analytics.totalClassesAvailable} classes
            </Text>
          </View>

          <View style={styles.metricCard}>
            <View style={styles.metricHeader}>
              <Video size={20} color="#38A169" />
              <Text style={styles.metricTitle}>Video Learning</Text>
            </View>
            <Text style={styles.metricValue}>{formatTime(analytics.totalVideoWatchTime)}</Text>
            <View style={styles.metricDetail}>
              <Text style={styles.metricSubtitle}>
                {analytics.totalVideosWatched} videos completed
              </Text>
            </View>
          </View>
        </View>

        {/* Current Streaks */}
        {analytics.currentStreaks.length > 0 && (
          <View style={styles.streaksCard}>
            <View style={styles.streaksHeader}>
              <Zap size={20} color="#D4A012" />
              <Text style={styles.streaksTitle}>Active Streaks</Text>
            </View>
            
            <View style={styles.streaksList}>
              {analytics.currentStreaks.map((streak, index) => (
                <View key={index} style={styles.streakItem}>
                  <Text style={styles.streakEmoji}>{getStreakEmoji(streak.streak_type)}</Text>
                  <View style={styles.streakInfo}>
                    <Text style={styles.streakName}>
                      {streak.streak_type.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Text>
                    <Text style={styles.streakDays}>{streak.current_streak} days</Text>
                  </View>
                  <View style={styles.streakBadge}>
                    <Text style={styles.streakBadgeText}>🔥 {streak.current_streak}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Weekly Activity Chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <TrendingUp size={20} color="#AF52DE" />
            <Text style={styles.chartTitle}>Weekly Activity</Text>
          </View>
          {renderChart(analytics.weeklyActivity)}
          <Text style={styles.chartSubtitle}>
            Total: {analytics.weeklyActivity.reduce((sum, day) => sum + day.minutes, 0)} minutes this week
          </Text>
        </View>

        {/* Top Activities */}
        {analytics.topActivities.length > 0 && (
          <View style={styles.activitiesCard}>
            <View style={styles.activitiesHeader}>
              <Target size={20} color="#C53030" />
              <Text style={styles.activitiesTitle}>Most Used Features</Text>
            </View>
            
            {analytics.topActivities.map((activity, index) => (
              <View key={index} style={styles.activityItem}>
                <View style={styles.activityInfo}>
                  <Text style={styles.activityName}>{activity.screen}</Text>
                  <Text style={styles.activityCount}>{activity.count} visits</Text>
                </View>
                <View style={styles.activityProgress}>
                  <View style={styles.activityProgressBar}>
                    <View style={[
                      styles.activityProgressFill,
                      { width: `${activity.percentage}%` }
                    ]} />
                  </View>
                  <Text style={styles.activityPercentage}>{activity.percentage}%</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Recent Achievements */}
        {analytics.recentAchievements.length > 0 && (
          <View style={styles.achievementsCard}>
            <View style={styles.achievementsHeader}>
              <Trophy size={20} color="#FFD700" />
              <Text style={styles.achievementsTitle}>Recent Achievements</Text>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.achievementsList}>
              {analytics.recentAchievements.map((achievement, index) => (
                <View key={index} style={styles.achievementItem}>
                  <Text style={styles.achievementIcon}>{achievement.achievement_icon}</Text>
                  <Text style={styles.achievementName}>{achievement.achievement_name}</Text>
                  <Text style={styles.achievementDescription}>{achievement.achievement_description}</Text>
                  <View style={styles.achievementPoints}>
                    <Star size={12} color="#FFD700" />
                    <Text style={styles.achievementPointsText}>{achievement.points_awarded} pts</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* AI Insights */}
        <View style={styles.insightsCard}>
          <View style={styles.insightsHeader}>
            <Brain size={20} color="#9333EA" />
            <Text style={styles.insightsTitle}>AI-Powered Insights</Text>
          </View>
          
          {insights.map((insight, index) => (
            <View key={index} style={styles.insightItem}>
              <View style={styles.insightBullet} />
              <Text style={styles.insightText}>{insight}</Text>
            </View>
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)/schedules')}
          >
            <Calendar size={20} color="#22592d" />
            <Text style={styles.actionButtonText}>Join More Classes</Text>
            <ChevronRight size={16} color="#22592d" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/(tabs)')}
          >
            <BookOpen size={20} color="#38A169" />
            <Text style={styles.actionButtonText}>Watch Educational Videos</Text>
            <ChevronRight size={16} color="#38A169" />
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => router.push('/study/notes' as any)}
          >
            <BookOpen size={20} color="#9333EA" />
            <Text style={styles.actionButtonText}>Study Notes</Text>
            <ChevronRight size={16} color="#9333EA" />
          </TouchableOpacity>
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
    marginBottom: 20,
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
  heroSection: {
    backgroundColor: '#22592d',
    paddingHorizontal: 20,
    paddingVertical: 32,
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 32,
    textAlign: 'center',
  },
  heroStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  heroStat: {
    alignItems: 'center',
  },
  heroStatNumber: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroStatLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  metricCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
    marginLeft: 8,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 12,
  },
  metricDetail: {
    marginTop: 8,
  },
  metricSubtitle: {
    fontSize: 12,
    color: '#8E8E93',
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
    marginRight: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    minWidth: 32,
  },
  streaksCard: {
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
  streaksHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  streaksTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  streaksList: {
    gap: 12,
  },
  streakItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  streakEmoji: {
    fontSize: 24,
    marginRight: 12,
  },
  streakInfo: {
    flex: 1,
  },
  streakName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  streakDays: {
    fontSize: 14,
    color: '#8E8E93',
  },
  streakBadge: {
    backgroundColor: '#D4A01215',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  streakBadgeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D4A012',
  },
  chartCard: {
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
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  chartContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 140,
    gap: 8,
  },
  barContainer: {
    alignItems: 'center',
    flex: 1,
  },
  barWrapper: {
    height: 120,
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    color: '#8E8E93',
    marginBottom: 2,
  },
  barValue: {
    fontSize: 10,
    fontWeight: '600',
    color: '#000000',
  },
  chartSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
  activitiesCard: {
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
  activitiesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activitiesTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  activityInfo: {
    flex: 1,
    marginRight: 16,
  },
  activityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 2,
  },
  activityCount: {
    fontSize: 12,
    color: '#8E8E93',
  },
  activityProgress: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  activityProgressBar: {
    width: 60,
    height: 4,
    backgroundColor: '#F2F2F7',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 4,
  },
  activityProgressFill: {
    height: '100%',
    backgroundColor: '#22592d',
    borderRadius: 2,
  },
  activityPercentage: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22592d',
  },
  achievementsCard: {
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
  achievementsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  achievementsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  achievementsList: {
    flexDirection: 'row',
  },
  achievementItem: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 140,
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 8,
  },
  achievementPoints: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFD70015',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  achievementPointsText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFD700',
    marginLeft: 4,
  },
  insightsCard: {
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
  actionsSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 12,
  },
});