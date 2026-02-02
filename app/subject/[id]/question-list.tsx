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
  Calendar,
  Award,
  Play,
  FileText,
  Eye,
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

// Difficulty colors
const difficultyColors = {
  easy: { bg: '#DCFCE7', text: '#166534' },
  medium: { bg: '#FEF3C7', text: '#92400E' },
  hard: { bg: '#FEE2E2', text: '#991B1B' },
};

// Question Card Component
interface QuestionCardProps {
  question: PastQuestion;
  index: number;
  theme: typeof subjectThemes[string];
  onPress: () => void;
}

const QuestionCard = ({ question, index, theme, onPress }: QuestionCardProps) => {
  const isObjective = question.question_type === 'objective';
  const Icon = isObjective ? CheckCircle : PenTool;
  const difficulty = difficultyColors[question.difficulty_level || 'medium'];
  const hasVideos = (question.videos?.length || 0) > 0;
  const hasAnswers = (question.answers?.length || 0) > 0;

  // Truncate question text
  const truncatedText = question.question_text.length > 120
    ? question.question_text.substring(0, 120) + '...'
    : question.question_text;

  return (
    <TouchableOpacity
      style={styles.questionCard}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.questionHeader}>
        <View style={[styles.questionNumber, { backgroundColor: theme.light }]}>
          <Text style={[styles.questionNumberText, { color: theme.primary }]}>
            {question.question_number || index + 1}
          </Text>
        </View>
        <View style={styles.questionMeta}>
          {question.exam_year && (
            <View style={styles.metaBadge}>
              <Calendar size={12} color={THEME.textSecondary} />
              <Text style={styles.metaBadgeText}>{question.exam_year}</Text>
            </View>
          )}
          {question.marks && (
            <View style={styles.metaBadge}>
              <Award size={12} color={THEME.textSecondary} />
              <Text style={styles.metaBadgeText}>{question.marks} mark{question.marks > 1 ? 's' : ''}</Text>
            </View>
          )}
        </View>
      </View>

      <Text style={styles.questionText} numberOfLines={3}>
        {truncatedText}
      </Text>

      <View style={styles.questionFooter}>
        <View style={styles.contentIndicators}>
          {hasAnswers && (
            <View style={[styles.indicator, { backgroundColor: THEME.successBg }]}>
              <FileText size={12} color={THEME.success} />
              <Text style={[styles.indicatorText, { color: THEME.success }]}>Answer</Text>
            </View>
          )}
          {hasVideos && (
            <View style={[styles.indicator, { backgroundColor: THEME.primaryBg }]}>
              <Play size={12} color={THEME.primary} />
              <Text style={[styles.indicatorText, { color: THEME.primary }]}>Video</Text>
            </View>
          )}
        </View>
        <View style={[styles.difficultyBadge, { backgroundColor: difficulty.bg }]}>
          <Text style={[styles.difficultyText, { color: difficulty.text }]}>
            {(question.difficulty_level || 'medium').charAt(0).toUpperCase() + (question.difficulty_level || 'medium').slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.arrowContainer}>
        <ChevronRight size={20} color={THEME.textSecondary} />
      </View>
    </TouchableOpacity>
  );
};

export default function QuestionListScreen() {
  const { id, topicId, topicTitle, questionType } = useLocalSearchParams<{
    id: string;
    topicId: string;
    topicTitle: string;
    questionType: 'objective' | 'essay';
  }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [questions, setQuestions] = useState<PastQuestion[]>([]);

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const isObjective = questionType === 'objective';
  const Icon = isObjective ? CheckCircle : PenTool;
  const typeLabel = isObjective ? 'Objective Questions' : 'Essay Questions';
  const typeColor = isObjective ? THEME.success : THEME.primary;

  const loadData = async () => {
    try {
      const data = await pastQuestionsService.getQuestionsForTopic(topicId, questionType);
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
  }, [topicId, questionType]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [topicId, questionType])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const navigateToQuestion = (questionId: string) => {
    router.push({
      pathname: '/subject/[id]/question-detail',
      params: {
        id: subjectSlug,
        questionId,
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
            <View style={[styles.headerIcon, { backgroundColor: isObjective ? THEME.successBg : THEME.primaryBg }]}>
              <Icon size={28} color={typeColor} strokeWidth={2} />
            </View>
            <Text style={styles.headerTitle}>{typeLabel}</Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>{topicTitle}</Text>

            {/* Count Badge */}
            <View style={styles.countContainer}>
              <Text style={styles.countValue}>{questions.length}</Text>
              <Text style={styles.countLabel}>Questions Available</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {questions.length > 0 ? (
            <View style={styles.questionsList}>
              {questions.map((question, index) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  index={index}
                  theme={theme}
                  onPress={() => navigateToQuestion(question.id)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <FileQuestion size={48} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Questions Yet</Text>
              <Text style={styles.emptyText}>
                {typeLabel} for this topic will be added soon.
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
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 16,
    paddingHorizontal: 40,
    textAlign: 'center',
  },
  countContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  countValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  countLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  content: {
    padding: 16,
    marginTop: -12,
  },
  questionsList: {
    gap: 12,
  },
  questionCard: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    position: 'relative',
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  questionNumber: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionNumberText: {
    fontSize: 16,
    fontWeight: '700',
  },
  questionMeta: {
    flexDirection: 'row',
    gap: 10,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: THEME.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaBadgeText: {
    fontSize: 11,
    color: THEME.textSecondary,
    fontWeight: '500',
  },
  questionText: {
    fontSize: 15,
    color: THEME.textPrimary,
    lineHeight: 22,
    marginBottom: 14,
    paddingRight: 24,
  },
  questionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contentIndicators: {
    flexDirection: 'row',
    gap: 8,
  },
  indicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  indicatorText: {
    fontSize: 11,
    fontWeight: '600',
  },
  difficultyBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  arrowContainer: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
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
