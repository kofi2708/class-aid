import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft,
  FileQuestion,
  CheckCircle,
  PenTool,
  ChevronRight,
  BookOpen,
  Clock,
  Award,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  pastQuestionsService,
  PastQuestion,
} from '@/lib/supabase';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Theme colors
const THEME = {
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  primary: '#3B82F6',
  primaryLight: '#60A5FA',
  primaryBg: '#DBEAFE',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  successBg: '#D1FAE5',
  warning: '#F59E0B',
  danger: '#EF4444',
};

// Subject themes
const subjectThemes: Record<string, { primary: string; light: string; gradient: [string, string, string] }> = {
  'elective-mathematics': { primary: '#22592d', light: '#E8F5E9', gradient: ['#22592d', '#2E7D32', '#388E3C'] },
  'integrated-science': { primary: '#0D47A1', light: '#E3F2FD', gradient: ['#0D47A1', '#1565C0', '#1976D2'] },
  'core-mathematics': { primary: '#E65100', light: '#FFF3E0', gradient: ['#E65100', '#F57C00', '#FF9800'] },
  'elective-biology': { primary: '#1B5E20', light: '#E8F5E9', gradient: ['#1B5E20', '#2E7D32', '#43A047'] },
  'elective-chemistry': { primary: '#6A1B9A', light: '#F3E5F5', gradient: ['#6A1B9A', '#8E24AA', '#9C27B0'] },
  'elective-physics': { primary: '#B71C1C', light: '#FFEBEE', gradient: ['#B71C1C', '#C62828', '#D32F2F'] },
  'english-language': { primary: '#1565C0', light: '#E3F2FD', gradient: ['#1565C0', '#1976D2', '#2196F3'] },
  'social-studies': { primary: '#5D4037', light: '#EFEBE9', gradient: ['#5D4037', '#6D4C41', '#795548'] },
};

// Question Type Card Component
interface QuestionTypeCardProps {
  type: 'objective' | 'essay';
  count: number;
  theme: typeof subjectThemes[string];
  onPress: () => void;
}

const QuestionTypeCard = ({ type, count, theme, onPress }: QuestionTypeCardProps) => {
  const isObjective = type === 'objective';
  const Icon = isObjective ? CheckCircle : PenTool;
  const title = isObjective ? 'Objective Questions' : 'Essay Questions';
  const description = isObjective 
    ? 'Multiple choice questions with options A-D' 
    : 'Written questions requiring detailed answers';
  const color = isObjective ? THEME.success : THEME.primary;
  const bgColor = isObjective ? THEME.successBg : THEME.primaryBg;

  return (
    <TouchableOpacity
      style={styles.typeCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.typeIconContainer, { backgroundColor: bgColor }]}>
        <Icon size={28} color={color} strokeWidth={2} />
      </View>
      <View style={styles.typeCardContent}>
        <Text style={styles.typeCardTitle}>{title}</Text>
        <Text style={styles.typeCardDescription}>{description}</Text>
        <View style={styles.typeCardMeta}>
          <View style={[styles.countBadge, { backgroundColor: bgColor }]}>
            <Text style={[styles.countBadgeText, { color }]}>{count} questions</Text>
          </View>
        </View>
      </View>
      <ChevronRight size={24} color={THEME.textSecondary} />
    </TouchableOpacity>
  );
};

export default function TopicQuestionsScreen() {
  const { id, topicId, topicTitle } = useLocalSearchParams<{ 
    id: string; 
    topicId: string; 
    topicTitle: string;
  }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [questions, setQuestions] = useState<PastQuestion[]>([]);

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];

  const objectiveCount = questions.filter(q => q.question_type === 'objective').length;
  const essayCount = questions.filter(q => q.question_type === 'essay').length;

  const loadData = async () => {
    try {
      const data = await pastQuestionsService.getQuestionsForTopic(topicId);
      setQuestions(data);
    } catch (error) {
      console.error('Error loading questions:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [topicId]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [topicId])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const navigateToQuestions = (questionType: 'objective' | 'essay') => {
    router.push({
      pathname: '/subject/[id]/question-list',
      params: {
        id: subjectSlug,
        topicId,
        topicTitle,
        questionType,
      },
    });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.primary}
          />
        }
      >
        {/* Header */}
        <LinearGradient colors={[THEME.slate, THEME.slateMid]} style={styles.header}>
          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerContent}>
            <View style={[styles.headerIcon, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <FileQuestion size={28} color="#FFFFFF" strokeWidth={1.8} />
            </View>
            <Text style={styles.headerLabel}>Topic</Text>
            <Text style={styles.headerTitle} numberOfLines={2}>{topicTitle}</Text>

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{questions.length}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{objectiveCount}</Text>
                <Text style={styles.statLabel}>Objective</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{essayCount}</Text>
                <Text style={styles.statLabel}>Essay</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.sectionTitle}>Select Question Type</Text>

          {/* Question Type Cards */}
          {objectiveCount > 0 && (
            <QuestionTypeCard
              type="objective"
              count={objectiveCount}
              theme={theme}
              onPress={() => navigateToQuestions('objective')}
            />
          )}

          {essayCount > 0 && (
            <QuestionTypeCard
              type="essay"
              count={essayCount}
              theme={theme}
              onPress={() => navigateToQuestions('essay')}
            />
          )}

          {questions.length === 0 && (
            <View style={styles.emptyState}>
              <FileQuestion size={48} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Questions Yet</Text>
              <Text style={styles.emptyText}>
                Questions for this topic will be added soon.
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.surface,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 28,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 12,
  },
  content: {
    padding: 16,
    marginTop: -12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  typeIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  typeCardContent: {
    flex: 1,
  },
  typeCardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 4,
  },
  typeCardDescription: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 10,
    lineHeight: 18,
  },
  typeCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: THEME.white,
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
