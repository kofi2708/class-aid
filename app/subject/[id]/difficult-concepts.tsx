import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  RefreshControl,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft,
  Brain,
  BookOpen,
  Video,
  FileText,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Target,
  Lightbulb,
  AlertTriangle,
  GraduationCap,
  Settings,
  Play,
  Eye,
  Zap,
  Star,
  TrendingUp,
  Clock,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  difficultConceptsService,
  syllabusService,
  DifficultConcept,
  TopicWithConcepts,
  GeneralConceptCategory,
  SyllabusYear,
  SyllabusTerm,
  SyllabusTopic,
} from '@/lib/supabase';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const subjectThemes: Record<string, { primary: string; gradient: [string, string, string]; light: string }> = {
  'elective-mathematics': { primary: '#22592d', gradient: ['#1a4a24', '#22592d', '#2E7D32'], light: '#E8F5E9' },
  'integrated-science': { primary: '#0D47A1', gradient: ['#0a3d8f', '#0D47A1', '#1565C0'], light: '#E3F2FD' },
  'core-mathematics': { primary: '#E65100', gradient: ['#cc4700', '#E65100', '#F57C00'], light: '#FFF3E0' },
  'elective-biology': { primary: '#1B5E20', gradient: ['#154d1a', '#1B5E20', '#2E7D32'], light: '#E8F5E9' },
  'elective-chemistry': { primary: '#6A1B9A', gradient: ['#5a1682', '#6A1B9A', '#8E24AA'], light: '#F3E5F5' },
  'elective-physics': { primary: '#B71C1C', gradient: ['#9a1818', '#B71C1C', '#C62828'], light: '#FFEBEE' },
};

const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
};

// Tab options
type ViewMode = 'syllabus' | 'general';

export default function DifficultConceptsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('syllabus');
  
  // Syllabus-based data
  const [syllabusYears, setSyllabusYears] = useState<SyllabusYear[]>([]);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [topicConcepts, setTopicConcepts] = useState<Map<string, DifficultConcept[]>>(new Map());
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  
  // General concepts data
  const [generalCategories, setGeneralCategories] = useState<GeneralConceptCategory[]>([]);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  
  // Stats
  const [stats, setStats] = useState({ totalConcepts: 0, totalVideos: 0, totalTopics: 0 });

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const loadData = useCallback(async () => {
    try {
      // Load syllabus structure
      const years = await syllabusService.getSyllabusForSubject(subjectSlug);
      setSyllabusYears(years);
      
      if (years.length > 0 && !selectedYear) {
        setSelectedYear(years[0].id);
      }

      // Load concepts grouped by topic
      const conceptsByTopic = await difficultConceptsService.getConceptsByTopic(subjectSlug);
      const conceptsMap = new Map<string, DifficultConcept[]>();
      let totalVids = 0;
      
      conceptsByTopic.forEach(group => {
        conceptsMap.set(group.topic_id, group.concepts);
        group.concepts.forEach(c => {
          totalVids += c.video_count || 0;
        });
      });
      setTopicConcepts(conceptsMap);

      // Load general concepts
      const general = await difficultConceptsService.getGeneralConcepts(subjectSlug);
      setGeneralCategories(general);

      // Calculate stats
      let totalConcepts = 0;
      conceptsByTopic.forEach(g => totalConcepts += g.concepts.length);
      general.forEach(g => totalConcepts += g.concepts.length);
      
      setStats({
        totalConcepts,
        totalVideos: totalVids,
        totalTopics: conceptsByTopic.length,
      });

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

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const toggleTopic = (topicId: string) => {
    setExpandedTopics(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const navigateToConceptDetail = (conceptId: string) => {
    router.push({
      pathname: '/subject/[id]/concept-detail',
      params: { id: subjectSlug, conceptId },
    });
  };

  const navigateToAdmin = () => {
    router.push({
      pathname: '/subject/[id]/concepts-admin',
      params: { id: subjectSlug },
    });
  };

  // Get topics for selected year
  const getTopicsForYear = () => {
    const year = syllabusYears.find(y => y.id === selectedYear);
    if (!year) return [];
    
    const topics: { topic: SyllabusTopic; term: SyllabusTerm }[] = [];
    (year.terms || []).forEach(term => {
      (term.topics || []).forEach(topic => {
        topics.push({ topic, term });
      });
    });
    return topics;
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Fundamentals': return BookOpen;
      case 'Problem Solving': return Target;
      case 'Exam Strategies': return GraduationCap;
      case 'Common Mistakes': return AlertTriangle;
      case 'Real-World Applications': return Zap;
      default: return Lightbulb;
    }
  };

  const getDifficultyStyle = (level: string) => {
    switch (level) {
      case 'easy': return { bg: '#DCFCE7', color: '#166534', label: 'Easy' };
      case 'medium': return { bg: '#FEF3C7', color: '#92400E', label: 'Medium' };
      case 'hard': return { bg: '#FEE2E2', color: '#991B1B', label: 'Hard' };
      default: return { bg: '#E2E8F0', color: '#475569', label: 'Unknown' };
    }
  };

  // Loading screen
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>Loading concepts...</Text>
      </SafeAreaView>
    );
  }

  const topicsForYear = getTopicsForYear();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Gradient Header */}
      <LinearGradient colors={theme.gradient} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.adminButton} onPress={navigateToAdmin}>
            <Settings size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.headerContent}>
          <View style={styles.headerIcon}>
            <Brain size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.headerTitle}>Difficult Concepts</Text>
          <Text style={styles.headerSubtitle}>{subjectName}</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.totalConcepts}</Text>
            <Text style={styles.statLabel}>Concepts</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.totalVideos}</Text>
            <Text style={styles.statLabel}>Videos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.totalTopics}</Text>
            <Text style={styles.statLabel}>Topics</Text>
          </View>
        </View>
      </LinearGradient>

      {/* View Mode Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'syllabus' && { backgroundColor: theme.primary }]}
          onPress={() => setViewMode('syllabus')}
        >
          <BookOpen size={18} color={viewMode === 'syllabus' ? '#FFFFFF' : theme.primary} />
          <Text style={[styles.tabText, viewMode === 'syllabus' && styles.tabTextActive]}>
            By Syllabus Topic
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, viewMode === 'general' && { backgroundColor: theme.primary }]}
          onPress={() => setViewMode('general')}
        >
          <Sparkles size={18} color={viewMode === 'general' ? '#FFFFFF' : theme.primary} />
          <Text style={[styles.tabText, viewMode === 'general' && styles.tabTextActive]}>
            General Concepts
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
            colors={[theme.primary]}
          />
        }
      >
        {viewMode === 'syllabus' ? (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* Year Selector */}
            {syllabusYears.length > 0 && (
              <View style={styles.yearSelector}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {syllabusYears.map(year => (
                    <TouchableOpacity
                      key={year.id}
                      style={[
                        styles.yearPill,
                        selectedYear === year.id && { backgroundColor: theme.primary },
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
            {topicsForYear.length === 0 ? (
              <View style={styles.emptyState}>
                <BookOpen size={48} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No Topics Yet</Text>
                <Text style={styles.emptyText}>
                  Add syllabus topics first to organize concepts
                </Text>
              </View>
            ) : (
              <View style={styles.topicsList}>
                {topicsForYear.map(({ topic, term }) => {
                  const concepts = topicConcepts.get(topic.id) || [];
                  const isExpanded = expandedTopics.has(topic.id);
                  const hasConcepts = concepts.length > 0;

                  return (
                    <View key={topic.id} style={styles.topicCard}>
                      <TouchableOpacity
                        style={styles.topicHeader}
                        onPress={() => hasConcepts && toggleTopic(topic.id)}
                        activeOpacity={hasConcepts ? 0.7 : 1}
                      >
                        <View style={[styles.topicIconWrap, { backgroundColor: theme.light }]}>
                          <BookOpen size={20} color={theme.primary} />
                        </View>
                        <View style={styles.topicInfo}>
                          <Text style={styles.topicTitle} numberOfLines={2}>
                            {topic.title}
                          </Text>
                          <Text style={styles.topicMeta}>
                            {term.name} • {concepts.length} concept{concepts.length !== 1 ? 's' : ''}
                          </Text>
                        </View>
                        {hasConcepts && (
                          <View style={styles.topicArrow}>
                            {isExpanded ? (
                              <ChevronDown size={22} color="#64748B" />
                            ) : (
                              <ChevronRight size={22} color="#64748B" />
                            )}
                          </View>
                        )}
                      </TouchableOpacity>

                      {isExpanded && hasConcepts && (
                        <View style={styles.conceptsList}>
                          {concepts.map((concept, idx) => {
                            const diff = getDifficultyStyle(concept.difficulty_level);
                            return (
                              <TouchableOpacity
                                key={concept.id}
                                style={[
                                  styles.conceptCard,
                                  idx === concepts.length - 1 && { marginBottom: 0 },
                                ]}
                                onPress={() => navigateToConceptDetail(concept.id)}
                                activeOpacity={0.8}
                              >
                                <View style={[styles.conceptAccent, { backgroundColor: theme.primary }]} />
                                <View style={styles.conceptContent}>
                                  <View style={styles.conceptTop}>
                                    <Text style={styles.conceptTitle} numberOfLines={2}>
                                      {concept.title}
                                    </Text>
                                    <View style={[styles.diffBadge, { backgroundColor: diff.bg }]}>
                                      <Text style={[styles.diffText, { color: diff.color }]}>
                                        {diff.label}
                                      </Text>
                                    </View>
                                  </View>
                                  {concept.description && (
                                    <Text style={styles.conceptDesc} numberOfLines={2}>
                                      {concept.description}
                                    </Text>
                                  )}
                                  <View style={styles.conceptMeta}>
                                    {(concept.video_count || 0) > 0 && (
                                      <View style={styles.metaItem}>
                                        <Video size={14} color="#6366F1" />
                                        <Text style={styles.metaText}>
                                          {concept.video_count} video{concept.video_count !== 1 ? 's' : ''}
                                        </Text>
                                      </View>
                                    )}
                                    {(concept.explanation_count || 0) > 0 && (
                                      <View style={styles.metaItem}>
                                        <FileText size={14} color="#10B981" />
                                        <Text style={styles.metaText}>
                                          {concept.explanation_count} section{concept.explanation_count !== 1 ? 's' : ''}
                                        </Text>
                                      </View>
                                    )}
                                    <View style={styles.metaItem}>
                                      <Eye size={14} color="#94A3B8" />
                                      <Text style={styles.metaText}>{concept.view_count}</Text>
                                    </View>
                                  </View>
                                </View>
                                <ChevronRight size={20} color="#CBD5E1" />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      )}

                      {!hasConcepts && (
                        <View style={styles.noConceptsHint}>
                          <Text style={styles.noConceptsText}>
                            No difficult concepts added yet
                          </Text>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </Animated.View>
        ) : (
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
            {/* General Concepts Section */}
            {generalCategories.length === 0 ? (
              <View style={styles.emptyState}>
                <Sparkles size={48} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No General Concepts</Text>
                <Text style={styles.emptyText}>
                  Add concepts that apply across all topics
                </Text>
                <TouchableOpacity
                  style={[styles.addButton, { backgroundColor: theme.primary }]}
                  onPress={navigateToAdmin}
                >
                  <Text style={styles.addButtonText}>Add Concepts</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.categoriesList}>
                {generalCategories.map(cat => {
                  const CategoryIcon = getCategoryIcon(cat.category);
                  const isExpanded = expandedCategories.has(cat.category);

                  return (
                    <View key={cat.category} style={styles.categoryCard}>
                      <TouchableOpacity
                        style={styles.categoryHeader}
                        onPress={() => toggleCategory(cat.category)}
                      >
                        <View style={[styles.categoryIconWrap, { backgroundColor: theme.light }]}>
                          <CategoryIcon size={22} color={theme.primary} />
                        </View>
                        <View style={styles.categoryInfo}>
                          <Text style={styles.categoryTitle}>{cat.category}</Text>
                          <Text style={styles.categoryCount}>
                            {cat.concepts.length} concept{cat.concepts.length !== 1 ? 's' : ''}
                          </Text>
                        </View>
                        {isExpanded ? (
                          <ChevronDown size={22} color="#64748B" />
                        ) : (
                          <ChevronRight size={22} color="#64748B" />
                        )}
                      </TouchableOpacity>

                      {isExpanded && (
                        <View style={styles.conceptsList}>
                          {cat.concepts.map((concept, idx) => {
                            const diff = getDifficultyStyle(concept.difficulty_level);
                            return (
                              <TouchableOpacity
                                key={concept.id}
                                style={[
                                  styles.conceptCard,
                                  idx === cat.concepts.length - 1 && { marginBottom: 0 },
                                ]}
                                onPress={() => navigateToConceptDetail(concept.id)}
                                activeOpacity={0.8}
                              >
                                <View style={[styles.conceptAccent, { backgroundColor: theme.primary }]} />
                                <View style={styles.conceptContent}>
                                  <View style={styles.conceptTop}>
                                    <Text style={styles.conceptTitle} numberOfLines={2}>
                                      {concept.title}
                                    </Text>
                                    <View style={[styles.diffBadge, { backgroundColor: diff.bg }]}>
                                      <Text style={[styles.diffText, { color: diff.color }]}>
                                        {diff.label}
                                      </Text>
                                    </View>
                                  </View>
                                  {concept.description && (
                                    <Text style={styles.conceptDesc} numberOfLines={2}>
                                      {concept.description}
                                    </Text>
                                  )}
                                  <View style={styles.conceptMeta}>
                                    {(concept.video_count || 0) > 0 && (
                                      <View style={styles.metaItem}>
                                        <Video size={14} color="#6366F1" />
                                        <Text style={styles.metaText}>{concept.video_count}</Text>
                                      </View>
                                    )}
                                    {(concept.explanation_count || 0) > 0 && (
                                      <View style={styles.metaItem}>
                                        <FileText size={14} color="#10B981" />
                                        <Text style={styles.metaText}>{concept.explanation_count}</Text>
                                      </View>
                                    )}
                                  </View>
                                </View>
                                <ChevronRight size={20} color="#CBD5E1" />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </Animated.View>
        )}

        {/* Bottom Spacing */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    color: '#64748B',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: Platform.OS === 'android' ? 44 : 12,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  adminButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
    marginBottom: 24,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    margin: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  yearSelector: {
    marginBottom: 20,
  },
  yearPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  yearPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  yearPillTextActive: {
    color: '#FFFFFF',
  },
  topicsList: {
    gap: 12,
  },
  topicCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  topicIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topicInfo: {
    flex: 1,
    marginLeft: 14,
  },
  topicTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    lineHeight: 20,
  },
  topicMeta: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 3,
  },
  topicArrow: {
    marginLeft: 8,
  },
  noConceptsHint: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  noConceptsText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  conceptsList: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  conceptCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  conceptAccent: {
    width: 4,
    alignSelf: 'stretch',
  },
  conceptContent: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  conceptTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  conceptTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    lineHeight: 19,
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  diffText: {
    fontSize: 11,
    fontWeight: '700',
  },
  conceptDesc: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 6,
    lineHeight: 18,
  },
  conceptMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
  },
  categoriesList: {
    gap: 12,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  categoryIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryInfo: {
    flex: 1,
    marginLeft: 14,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  categoryCount: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  addButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
