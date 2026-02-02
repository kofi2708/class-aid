import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Animated,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft,
  FileQuestion,
  BookOpen,
  ChevronRight,
  Layers,
  Settings,
  CheckCircle,
  PenTool,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  supabase,
  syllabusService,
  SyllabusYear,
  SyllabusTopic,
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

const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
  'english-language': 'English Language',
  'social-studies': 'Social Studies',
};

export default function PastQuestionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Syllabus data
  const [syllabusYears, setSyllabusYears] = useState<SyllabusYear[]>([]);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  
  // Question counts per topic
  const [topicQuestionCounts, setTopicQuestionCounts] = useState<Map<string, { objective: number; essay: number }>>(new Map());
  
  // Stats
  const [stats, setStats] = useState({ total: 0, objective: 0, essay: 0, topics: 0 });

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const loadData = useCallback(async () => {
    try {
      // Load syllabus structure (years -> terms -> topics)
      const years = await syllabusService.getSyllabusForSubject(subjectSlug);
      setSyllabusYears(years);
      
      if (years.length > 0 && !selectedYear) {
        setSelectedYear(years[0].id);
      }

      // Get question counts per topic
      const { data: questions, error } = await supabase
        .from('past_questions')
        .select('topic_id, question_type')
        .eq('subject_slug', subjectSlug)
        .eq('is_published', true);

      if (!error && questions) {
        const counts = new Map<string, { objective: number; essay: number }>();
        let totalObjective = 0;
        let totalEssay = 0;

        questions.forEach(q => {
          if (q.topic_id) {
            if (!counts.has(q.topic_id)) {
              counts.set(q.topic_id, { objective: 0, essay: 0 });
            }
            const current = counts.get(q.topic_id)!;
            if (q.question_type === 'objective') {
              current.objective++;
              totalObjective++;
            } else {
              current.essay++;
              totalEssay++;
            }
          }
        });

        setTopicQuestionCounts(counts);

        // Count total topics from syllabus
        let totalTopics = 0;
        years.forEach(year => {
          (year.terms || []).forEach(term => {
            totalTopics += (term.topics || []).length;
          });
        });

        setStats({
          total: totalObjective + totalEssay,
          objective: totalObjective,
          essay: totalEssay,
          topics: totalTopics,
        });
      }

      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [subjectSlug, selectedYear]);

  useEffect(() => {
    loadData();
  }, [subjectSlug]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const navigateToTopicQuestions = (topic: SyllabusTopic) => {
    router.push({
      pathname: '/subject/[id]/topic-questions',
      params: {
        id: subjectSlug,
        topicId: topic.id,
        topicTitle: topic.title,
      },
    });
  };

  const navigateToAdmin = () => {
    router.push({
      pathname: '/subject/[id]/questions-admin',
      params: { id: subjectSlug },
    });
  };

  // Get all topics for selected year (flattened from all terms)
  const getTopicsForYear = (): SyllabusTopic[] => {
    const year = syllabusYears.find(y => y.id === selectedYear);
    if (!year) return [];
    // Flatten all topics from all terms
    const allTopics: SyllabusTopic[] = [];
    (year.terms || []).forEach(term => {
      (term.topics || []).forEach(topic => {
        allTopics.push(topic);
      });
    });
    return allTopics;
  };

  // Get question counts for a topic
  const getTopicCounts = (topicId: string) => {
    return topicQuestionCounts.get(topicId) || { objective: 0, essay: 0 };
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading questions...</Text>
      </SafeAreaView>
    );
  }

  const topicsForYear = getTopicsForYear();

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
        <LinearGradient
          colors={[THEME.slate, THEME.slateMid, THEME.slateLight]}
          style={styles.header}
        >
          {/* Decorative patterns */}
          <View style={styles.headerPatterns}>
            <View style={styles.patternCircle1} />
            <View style={styles.patternCircle2} />
          </View>

          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.headerNavTitle}>Past Questions</Text>
            <TouchableOpacity style={styles.adminButton} onPress={navigateToAdmin}>
              <Settings size={20} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerContent}>
            <LinearGradient
              colors={[THEME.primary, THEME.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerIconLarge}
            >
              <FileQuestion size={32} color="#FFFFFF" strokeWidth={1.8} />
            </LinearGradient>
            <Text style={styles.subjectName}>{subjectName}</Text>
            <Text style={styles.headerSubtitle}>Practice with Past Exam Questions</Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <FileQuestion size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{stats.total}</Text>
                  <Text style={styles.statLabel}>Questions</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <Layers size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{stats.topics}</Text>
                  <Text style={styles.statLabel}>Topics</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Year Selector */}
          {syllabusYears.length > 0 && (
            <View style={styles.yearSelector}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {syllabusYears.map(year => (
                  <TouchableOpacity
                    key={year.id}
                    style={[
                      styles.yearPill,
                      selectedYear === year.id && { backgroundColor: THEME.primary },
                    ]}
                    onPress={() => setSelectedYear(year.id)}
                  >
                    <Text style={[
                      styles.yearPillText,
                      selectedYear === year.id && styles.yearPillTextActive,
                    ]}>
                      {year.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Topics List */}
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {topicsForYear.length === 0 ? (
              <View style={styles.emptyState}>
                <BookOpen size={48} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No Topics Yet</Text>
                <Text style={styles.emptyText}>
                  Add syllabus topics first to organize questions
                </Text>
              </View>
            ) : (
              <View style={styles.topicsList}>
                {topicsForYear.map((topic, idx) => {
                  const counts = getTopicCounts(topic.id);
                  const totalQuestions = counts.objective + counts.essay;

                  return (
                    <TouchableOpacity
                      key={topic.id}
                      style={[
                        styles.topicCard,
                        idx === topicsForYear.length - 1 && styles.topicCardLast,
                      ]}
                      onPress={() => navigateToTopicQuestions(topic)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.topicRow}>
                        <View style={[styles.topicDot, { backgroundColor: theme.primary }]} />
                        <View style={styles.topicContent}>
                          <Text style={styles.topicTitle} numberOfLines={2}>
                            {topic.title}
                          </Text>
                          {totalQuestions > 0 && (
                            <View style={styles.questionBadges}>
                              {counts.objective > 0 && (
                                <View style={[styles.questionBadge, { backgroundColor: THEME.successBg }]}>
                                  <CheckCircle size={10} color={THEME.success} />
                                  <Text style={[styles.questionBadgeText, { color: THEME.success }]}>
                                    {counts.objective} Obj
                                  </Text>
                                </View>
                              )}
                              {counts.essay > 0 && (
                                <View style={[styles.questionBadge, { backgroundColor: THEME.primaryBg }]}>
                                  <PenTool size={10} color={THEME.primary} />
                                  <Text style={[styles.questionBadgeText, { color: THEME.primary }]}>
                                    {counts.essay} Essay
                                  </Text>
                                </View>
                              )}
                            </View>
                          )}
                        </View>
                        <View style={styles.topicRight}>
                          {totalQuestions > 0 && (
                            <View style={[styles.countBadge, { backgroundColor: theme.light }]}>
                              <Text style={[styles.countBadgeText, { color: theme.primary }]}>
                                {totalQuestions}
                              </Text>
                            </View>
                          )}
                          <ChevronRight size={18} color="#CBD5E1" />
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </Animated.View>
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
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: THEME.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 30,
    position: 'relative',
    overflow: 'hidden',
  },
  headerPatterns: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  patternCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.03)',
    top: -50,
    right: -50,
  },
  patternCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.02)',
    bottom: -30,
    left: -30,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerNavTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  adminButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerIconLarge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  subjectName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  statBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statIconBg: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 20,
  },
  contentContainer: {
    flex: 1,
    padding: 16,
    marginTop: -12,
  },
  yearSelector: {
    marginBottom: 16,
  },
  yearPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: THEME.white,
    marginRight: 10,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  yearPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  yearPillTextActive: {
    color: '#FFFFFF',
  },
  topicsList: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  topicCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  topicCardLast: {
    borderBottomWidth: 0,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topicDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  topicContent: {
    flex: 1,
  },
  topicTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: THEME.textPrimary,
    lineHeight: 20,
  },
  questionBadges: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  questionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  questionBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  topicRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: THEME.white,
    borderRadius: 16,
    marginTop: 20,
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
