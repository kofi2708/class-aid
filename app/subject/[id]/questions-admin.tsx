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
  Alert,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft,
  FileQuestion,
  Plus,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  PenTool,
  Calendar,
  ChevronRight,
  Video,
  FileText,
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



// Filter type
type FilterType = 'all' | 'objective' | 'essay';

// Question Card Component
interface QuestionCardProps {
  question: PastQuestion;
  theme: typeof subjectThemes[string];
  onEdit: () => void;
  onDelete: () => void;
  onTogglePublish: () => void;
}

const QuestionCard = ({ question, theme, onEdit, onDelete, onTogglePublish }: QuestionCardProps) => {
  const isObjective = question.question_type === 'objective';
  const Icon = isObjective ? CheckCircle : PenTool;
  const typeColor = isObjective ? THEME.success : THEME.primary;
  const typeBg = isObjective ? THEME.successBg : THEME.primaryBg;

  const truncatedText = question.question_text.length > 100
    ? question.question_text.substring(0, 100) + '...'
    : question.question_text;

  return (
    <View style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <View style={[styles.typeBadge, { backgroundColor: typeBg }]}>
          <Icon size={14} color={typeColor} />
          <Text style={[styles.typeBadgeText, { color: typeColor }]}>
            {isObjective ? 'Objective' : 'Essay'}
          </Text>
        </View>
        <View style={styles.questionMeta}>
          {question.exam_year && (
            <View style={styles.metaItem}>
              <Calendar size={12} color={THEME.textSecondary} />
              <Text style={styles.metaText}>{question.exam_year}</Text>
            </View>
          )}
          {!question.is_published && (
            <View style={[styles.statusBadge, { backgroundColor: '#FEE2E2' }]}>
              <EyeOff size={12} color="#991B1B" />
              <Text style={{ fontSize: 10, color: '#991B1B', fontWeight: '600' }}>Draft</Text>
            </View>
          )}
        </View>
      </View>

      <Text style={styles.questionText} numberOfLines={2}>
        {truncatedText}
      </Text>

      {/* Topic Info */}
      {question.topic_title && (
        <View style={styles.topicInfo}>
          <Text style={styles.topicText}>
            {question.year_name} • {question.term_name} • {question.topic_title}
          </Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.cardActions}>
        <View style={styles.leftActions}>
          {question.marks && (
            <View style={[styles.marksBadge, { backgroundColor: THEME.primaryBg }]}>
              <Text style={{ fontSize: 11, fontWeight: '600', color: THEME.primary }}>
                {question.marks} marks
              </Text>
            </View>
          )}
        </View>
        <View style={styles.rightActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onTogglePublish}
          >
            {question.is_published ? (
              <Eye size={18} color={THEME.success} />
            ) : (
              <EyeOff size={18} color={THEME.textSecondary} />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onEdit}
          >
            <Edit3 size={18} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={onDelete}
          >
            <Trash2 size={18} color={THEME.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default function QuestionsAdminScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [questions, setQuestions] = useState<PastQuestion[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];

  const loadData = async () => {
    try {
      const data = await pastQuestionsService.getAllQuestionsForAdmin(subjectSlug);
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
  }, [subjectSlug]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [subjectSlug])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleEdit = (questionId: string) => {
    router.push({
      pathname: '/subject/[id]/question-edit',
      params: { id: subjectSlug, questionId },
    });
  };

  const handleDelete = async (questionId: string) => {
    Alert.alert(
      'Delete Question',
      'Are you sure you want to delete this question? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await pastQuestionsService.deleteQuestion(questionId);
              loadData();
            } catch (error) {
              console.error('Error deleting question:', error);
              Alert.alert('Error', 'Failed to delete question');
            }
          },
        },
      ]
    );
  };

  const handleTogglePublish = async (question: PastQuestion) => {
    try {
      await pastQuestionsService.togglePublish(question.id, !question.is_published);
      loadData();
    } catch (error) {
      console.error('Error toggling publish:', error);
      Alert.alert('Error', 'Failed to update question');
    }
  };

  // Filter questions
  const filteredQuestions = questions.filter(q => {
    if (filter === 'all') return true;
    return q.question_type === filter;
  });

  // Stats
  const stats = {
    total: questions.length,
    objective: questions.filter(q => q.question_type === 'objective').length,
    essay: questions.filter(q => q.question_type === 'essay').length,
    published: questions.filter(q => q.is_published).length,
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
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => router.push({
                pathname: '/subject/[id]/question-edit',
                params: { id: subjectSlug },
              })}
            >
              <Plus size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <View style={styles.headerContent}>
            <View style={[styles.headerIcon, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <FileQuestion size={28} color="#FFFFFF" strokeWidth={1.8} />
            </View>
            <Text style={styles.headerTitle}>Manage Questions</Text>
            <Text style={styles.headerSubtitle}>{stats.total} questions • {stats.published} published</Text>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {/* Stats Cards */}
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: theme.light }]}>
              <Text style={[styles.statValue, { color: theme.primary }]}>{stats.total}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: THEME.successBg }]}>
              <Text style={[styles.statValue, { color: THEME.success }]}>{stats.objective}</Text>
              <Text style={styles.statLabel}>Objective</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: THEME.primaryBg }]}>
              <Text style={[styles.statValue, { color: THEME.primary }]}>{stats.essay}</Text>
              <Text style={styles.statLabel}>Essay</Text>
            </View>
          </View>

          {/* Filter Tabs */}
          <View style={styles.filterContainer}>
            {(['all', 'objective', 'essay'] as FilterType[]).map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterTab,
                  filter === type && { backgroundColor: theme.primary },
                ]}
                onPress={() => setFilter(type)}
              >
                {type === 'objective' && <CheckCircle size={14} color={filter === type ? '#FFF' : THEME.textSecondary} />}
                {type === 'essay' && <PenTool size={14} color={filter === type ? '#FFF' : THEME.textSecondary} />}
                <Text style={[
                  styles.filterTabText,
                  filter === type && styles.filterTabTextActive,
                ]}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Questions List */}
          {filteredQuestions.length > 0 ? (
            <View style={styles.questionsList}>
              {filteredQuestions.map(question => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  theme={theme}
                  onEdit={() => handleEdit(question.id)}
                  onDelete={() => handleDelete(question.id)}
                  onTogglePublish={() => handleTogglePublish(question)}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <FileQuestion size={48} color="#94A3B8" />
              <Text style={styles.emptyTitle}>No Questions Yet</Text>
              <Text style={styles.emptyText}>
                Tap the + button to add your first question.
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
    justifyContent: 'space-between',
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
  addButton: {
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
  },
  content: {
    padding: 16,
    marginTop: -12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: THEME.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  filterTabTextActive: {
    color: '#FFFFFF',
  },
  questionsList: {
    gap: 12,
  },
  questionCard: {
    backgroundColor: THEME.white,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  typeBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  questionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: THEME.textSecondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  questionText: {
    fontSize: 14,
    color: THEME.textPrimary,
    lineHeight: 20,
    marginBottom: 10,
  },
  topicInfo: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    marginBottom: 10,
  },
  topicText: {
    fontSize: 12,
    color: THEME.textSecondary,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  marksBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: THEME.surface,
    justifyContent: 'center',
    alignItems: 'center',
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
