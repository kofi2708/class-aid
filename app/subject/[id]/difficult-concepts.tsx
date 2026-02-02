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
  Layers,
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

// Theme colors - matching syllabus dark header with orange accent from card
const THEME = {
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  // Orange/amber accent from the difficult concepts card
  primary: '#D97706',
  primaryLight: '#FBBF24',
  primaryBg: '#FEF3C7',
  white: '#FFFFFF',
  surface: '#F8FAFC',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
};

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
  const [expandedTerms, setExpandedTerms] = useState<Set<string>>(new Set());
  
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
      
      // Count ALL syllabus topics from all years
      let totalTopicsFromSyllabus = 0;
      years.forEach(year => {
        (year.terms || []).forEach(term => {
          totalTopicsFromSyllabus += (term.topics || []).length;
        });
      });
      
      setStats({
        totalConcepts,
        totalVideos: totalVids,
        totalTopics: totalTopicsFromSyllabus,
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

  const navigateToTopicConcepts = (topicId: string, topicTitle: string, termName: string) => {
    router.push({
      pathname: '/subject/[id]/topic-concepts',
      params: { 
        id: subjectSlug, 
        topicId,
        topicTitle: encodeURIComponent(topicTitle),
        termName: encodeURIComponent(termName),
      },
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

  const toggleTerm = (termId: string) => {
    setExpandedTerms(prev => {
      const newSet = new Set(prev);
      if (newSet.has(termId)) {
        newSet.delete(termId);
      } else {
        newSet.add(termId);
      }
      return newSet;
    });
  };

  // Get terms for selected year
  const getTermsForYear = (): SyllabusTerm[] => {
    const year = syllabusYears.find(y => y.id === selectedYear);
    if (!year) return [];
    return year.terms || [];
  };

  // Get total topics count for a term
  const getTermTopicsCount = (term: SyllabusTerm): number => {
    return (term.topics || []).length;
  };

  // Get total concepts count for a term
  const getTermConceptsCount = (term: SyllabusTerm): number => {
    let count = 0;
    (term.topics || []).forEach(topic => {
      count += (topicConcepts.get(topic.id) || []).length;
    });
    return count;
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
        <ActivityIndicator size="large" color={THEME.primary} />
        <Text style={styles.loadingText}>Loading concepts...</Text>
      </SafeAreaView>
    );
  }

  const termsForYear = getTermsForYear();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={THEME.primary}
            colors={[THEME.primary]}
          />
        }
      >
        {/* Dark Slate Header - Like Syllabus */}
        <LinearGradient
          colors={[THEME.slate, THEME.slateMid, THEME.slateLight]}
          style={styles.headerGradient}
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
            <Text style={styles.headerNavTitle}>Difficult Concepts</Text>
            <TouchableOpacity style={styles.adminButton} onPress={navigateToAdmin}>
              <Settings size={20} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerContent}>
            {/* Icon with gradient - using orange accent */}
            <LinearGradient
              colors={[THEME.primary, THEME.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.headerIconLarge}
            >
              <Brain size={32} color="#FFFFFF" strokeWidth={1.8} />
            </LinearGradient>
            <Text style={styles.subjectName}>{subjectName}</Text>
            <Text style={styles.headerSubtitle}>Master Challenging Topics</Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <Lightbulb size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{stats.totalConcepts}</Text>
                  <Text style={styles.statLabel}>Concepts</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <Video size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{stats.totalVideos}</Text>
                  <Text style={styles.statLabel}>Videos</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <Layers size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{stats.totalTopics}</Text>
                  <Text style={styles.statLabel}>Topics</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Content Container with curved top */}
        <View style={styles.contentContainer}>
          {/* View Mode Tabs */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, viewMode === 'syllabus' && { backgroundColor: THEME.primary }]}
              onPress={() => setViewMode('syllabus')}
            >
              <BookOpen size={18} color={viewMode === 'syllabus' ? '#FFFFFF' : THEME.primary} />
              <Text style={[styles.tabText, viewMode === 'syllabus' && styles.tabTextActive]}>
                By Syllabus Topic
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, viewMode === 'general' && { backgroundColor: THEME.primary }]}
              onPress={() => setViewMode('general')}
            >
              <Sparkles size={18} color={viewMode === 'general' ? '#FFFFFF' : THEME.primary} />
              <Text style={[styles.tabText, viewMode === 'general' && styles.tabTextActive]}>
                General Concepts
              </Text>
            </TouchableOpacity>
          </View>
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

            {/* Terms and Topics List */}
            {termsForYear.length === 0 ? (
              <View style={styles.emptyState}>
                <BookOpen size={48} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No Topics Yet</Text>
                <Text style={styles.emptyText}>
                  Add syllabus topics first to organize concepts
                </Text>
              </View>
            ) : (
              <View style={styles.termsList}>
                {termsForYear.map((term) => {
                  const isExpanded = expandedTerms.has(term.id);
                  const topicsCount = getTermTopicsCount(term);
                  const conceptsCount = getTermConceptsCount(term);
                  const topics = term.topics || [];

                  return (
                    <View key={term.id} style={styles.termCard}>
                      {/* Term Header */}
                      <TouchableOpacity
                        style={styles.termHeader}
                        onPress={() => toggleTerm(term.id)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.termHeaderLeft}>
                          <View style={styles.termIconWrap}>
                            <Layers size={18} color={THEME.primary} />
                          </View>
                          <View style={styles.termInfo}>
                            <Text style={styles.termTitle}>{term.name}</Text>
                            <Text style={styles.termMeta}>
                              {topicsCount} topic{topicsCount !== 1 ? 's' : ''}
                              {conceptsCount > 0 && ` • ${conceptsCount} concept${conceptsCount !== 1 ? 's' : ''}`}
                            </Text>
                          </View>
                        </View>
                        <ChevronDown
                          size={22}
                          color={THEME.primary}
                          style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }}
                        />
                      </TouchableOpacity>

                      {/* Topics under this term */}
                      {isExpanded && topics.length > 0 && (
                        <View style={styles.topicsList}>
                          {topics.map((topic, idx) => {
                            const concepts = topicConcepts.get(topic.id) || [];
                            const conceptCount = concepts.length;

                            return (
                              <TouchableOpacity
                                key={topic.id}
                                style={[
                                  styles.topicCard,
                                  idx === topics.length - 1 && styles.topicCardLast,
                                ]}
                                onPress={() => navigateToTopicConcepts(topic.id, topic.title, term.name)}
                                activeOpacity={0.7}
                              >
                                <View style={styles.topicRow}>
                                  <View style={styles.topicDot} />
                                  <Text style={styles.topicTitle} numberOfLines={2}>
                                    {topic.title}
                                  </Text>
                                  <View style={styles.topicRight}>
                                    {conceptCount > 0 && (
                                      <View style={styles.conceptCountBadge}>
                                        <Text style={styles.conceptCountText}>{conceptCount}</Text>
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

                      {isExpanded && topics.length === 0 && (
                        <View style={styles.noTopicsHint}>
                          <Text style={styles.noTopicsText}>No topics in this term yet</Text>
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
                  style={[styles.addButton, { backgroundColor: THEME.primary }]}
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
                        <View style={[styles.categoryBadge, { backgroundColor: THEME.primaryBg }]}>
                          <Text style={[styles.categoryBadgeText, { color: THEME.primary }]}>
                            {cat.concepts.length}
                          </Text>
                        </View>
                        <Text style={styles.categoryTitle}>{cat.category}</Text>
                        <ChevronDown 
                          size={20} 
                          color="#94A3B8" 
                          style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }}
                        />
                      </TouchableOpacity>

                      {isExpanded && (
                        <View style={styles.conceptsList}>
                          {cat.concepts.map((concept, idx) => {
                            const diff = getDifficultyStyle(concept.difficulty_level);
                            return (
                              <TouchableOpacity
                                key={concept.id}
                                style={[
                                  styles.conceptItem,
                                  idx === cat.concepts.length - 1 && styles.conceptItemLast,
                                ]}
                                onPress={() => navigateToConceptDetail(concept.id)}
                                activeOpacity={0.7}
                              >
                                <View style={styles.conceptRow}>
                                  <Text style={styles.conceptNumber}>{idx + 1}</Text>
                                  <View style={styles.conceptContent}>
                                    <Text style={styles.conceptTitle} numberOfLines={2}>
                                      {concept.title}
                                    </Text>
                                    {concept.description && (
                                      <Text style={styles.conceptDesc} numberOfLines={1}>
                                        {concept.description}
                                      </Text>
                                    )}
                                  </View>
                                  <View style={styles.conceptRight}>
                                    <View style={[styles.diffDot, { backgroundColor: diff.color }]} />
                                    <ChevronRight size={18} color="#CBD5E1" />
                                  </View>
                                </View>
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
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.surface,
  },
  scrollView: {
    flex: 1,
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
  // Dark Slate Header Styles - matching syllabus
  headerGradient: {
    paddingTop: Platform.OS === 'android' ? 44 : 12,
    paddingBottom: 48,
    paddingHorizontal: 20,
  },
  headerPatterns: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  patternCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    top: -60,
    right: -40,
  },
  patternCircle2: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    bottom: 20,
    left: -30,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  headerNavTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  adminButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  headerContent: {
    alignItems: 'center',
  },
  headerIconLarge: {
    width: 68,
    height: 68,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: THEME.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
  },
  subjectName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.75)',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    gap: 10,
  },
  statIconBg: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: 8,
  },
  // Content Container with curved top
  contentContainer: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
    paddingTop: 20,
    paddingHorizontal: 16,
    minHeight: 400,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 20,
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
  // Terms list
  termsList: {
    gap: 12,
  },
  termCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  termHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  termIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: THEME.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  termInfo: {
    flex: 1,
  },
  termTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  termMeta: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
  },
  // Topics list (inside term)
  topicsList: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  topicCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  topicCardLast: {
    borderBottomWidth: 0,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    paddingLeft: 20,
  },
  topicDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: THEME.primary,
    marginRight: 12,
  },
  topicTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
    lineHeight: 19,
    paddingRight: 8,
  },
  topicRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  conceptCountBadge: {
    backgroundColor: THEME.primaryBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  conceptCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  noTopicsHint: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  noTopicsText: {
    fontSize: 13,
    color: '#94A3B8',
    fontStyle: 'italic',
  },
  // General concepts (keeping these for the general tab)
  conceptsList: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  conceptItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  conceptItemLast: {
    borderBottomWidth: 0,
  },
  conceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  conceptNumber: {
    width: 24,
    fontSize: 13,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  conceptContent: {
    flex: 1,
    paddingRight: 12,
  },
  conceptTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
    lineHeight: 19,
  },
  conceptDesc: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  conceptRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  diffDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  categoriesList: {
    gap: 8,
  },
  categoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingLeft: 16,
  },
  categoryBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryBadgeText: {
    fontSize: 13,
    fontWeight: '700',
  },
  categoryTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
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
