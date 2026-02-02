import React, { useState, useCallback } from 'react';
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
  Alert,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft,
  Brain,
  Plus,
  ChevronRight,
  ChevronDown,
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Video,
  FileText,
  Layers,
  BookOpen,
  Sparkles,
  Calendar,
  FolderOpen,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  difficultConceptsService, 
  syllabusService,
  DifficultConcept,
  SyllabusYear,
  GENERAL_CONCEPT_CATEGORIES,
} from '@/lib/supabase';

const THEME = {
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  primary: '#8B5CF6',
  primaryLight: '#A78BFA',
  primaryBg: '#F5F3FF',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

const subjectThemes: Record<string, { primary: string; light: string; gradient: [string, string, string] }> = {
  'elective-mathematics': { primary: '#22592d', light: '#E8F5E9', gradient: ['#22592d', '#2E7D32', '#388E3C'] },
  'integrated-science': { primary: '#0D47A1', light: '#E3F2FD', gradient: ['#0D47A1', '#1565C0', '#1976D2'] },
  'core-mathematics': { primary: '#E65100', light: '#FFF3E0', gradient: ['#E65100', '#F57C00', '#FF9800'] },
  'elective-biology': { primary: '#1B5E20', light: '#E8F5E9', gradient: ['#1B5E20', '#2E7D32', '#43A047'] },
  'elective-chemistry': { primary: '#6A1B9A', light: '#F3E5F5', gradient: ['#6A1B9A', '#8E24AA', '#9C27B0'] },
  'elective-physics': { primary: '#B71C1C', light: '#FFEBEE', gradient: ['#B71C1C', '#C62828', '#D32F2F'] },
};

const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
};

type ViewMode = 'syllabus' | 'general';

interface GroupedConcepts {
  [yearId: string]: {
    yearName: string;
    terms: {
      [termId: string]: {
        termName: string;
        topics: {
          [topicId: string]: {
            topicTitle: string;
            concepts: DifficultConcept[];
          };
        };
      };
    };
  };
}

interface GeneralGroup {
  category: string;
  concepts: DifficultConcept[];
}

export default function ConceptsAdminScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [concepts, setConcepts] = useState<DifficultConcept[]>([]);
  const [syllabusYears, setSyllabusYears] = useState<SyllabusYear[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('syllabus');
  
  // Expanded states
  const [expandedYears, setExpandedYears] = useState<Set<string>>(new Set());
  const [expandedTerms, setExpandedTerms] = useState<Set<string>>(new Set());
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  const loadData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      // Load syllabus structure
      const years = await syllabusService.getSyllabusForSubject(subjectSlug);
      setSyllabusYears(years);

      // Load all concepts for admin
      const data = await difficultConceptsService.getAllConceptsForAdmin(subjectSlug);
      setConcepts(data);
      
      // Auto-expand first year if nothing expanded
      if (years.length > 0 && expandedYears.size === 0) {
        setExpandedYears(new Set([years[0].id]));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [subjectSlug]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(() => {
    loadData(true);
  }, [loadData]);

  // Group concepts by year > term > topic
  const groupedConcepts: GroupedConcepts = {};
  const topicConceptsMap = new Map<string, DifficultConcept[]>();
  
  // Build topic -> concepts map
  concepts.filter(c => c.topic_id).forEach(concept => {
    const existing = topicConceptsMap.get(concept.topic_id!) || [];
    topicConceptsMap.set(concept.topic_id!, [...existing, concept]);
  });

  // Build hierarchical structure
  syllabusYears.forEach(year => {
    groupedConcepts[year.id] = {
      yearName: year.name,
      terms: {},
    };
    
    (year.terms || []).forEach(term => {
      groupedConcepts[year.id].terms[term.id] = {
        termName: term.name,
        topics: {},
      };
      
      (term.topics || []).forEach(topic => {
        const topicConcepts = topicConceptsMap.get(topic.id) || [];
        if (topicConcepts.length > 0) {
          groupedConcepts[year.id].terms[term.id].topics[topic.id] = {
            topicTitle: topic.title,
            concepts: topicConcepts,
          };
        }
      });
    });
  });

  // Group general concepts by category
  const generalGroups: GeneralGroup[] = [];
  const generalConcepts = concepts.filter(c => !c.topic_id);
  const categoryMap = new Map<string, DifficultConcept[]>();
  
  generalConcepts.forEach(concept => {
    const cat = concept.category || 'Uncategorized';
    const existing = categoryMap.get(cat) || [];
    categoryMap.set(cat, [...existing, concept]);
  });
  
  categoryMap.forEach((concepts, category) => {
    generalGroups.push({ category, concepts });
  });

  // Stats
  const topicConceptCount = concepts.filter(c => c.topic_id).length;
  const generalConceptCount = concepts.filter(c => !c.topic_id).length;
  const publishedCount = concepts.filter(c => c.is_published).length;
  const draftCount = concepts.filter(c => !c.is_published).length;

  // Toggle functions
  const toggleYear = (yearId: string) => {
    setExpandedYears(prev => {
      const next = new Set(prev);
      if (next.has(yearId)) {
        next.delete(yearId);
      } else {
        next.add(yearId);
      }
      return next;
    });
  };

  const toggleTerm = (termId: string) => {
    setExpandedTerms(prev => {
      const next = new Set(prev);
      if (next.has(termId)) {
        next.delete(termId);
      } else {
        next.add(termId);
      }
      return next;
    });
  };

  const toggleTopic = (topicId: string) => {
    setExpandedTopics(prev => {
      const next = new Set(prev);
      if (next.has(topicId)) {
        next.delete(topicId);
      } else {
        next.add(topicId);
      }
      return next;
    });
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(category)) {
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  };

  const handleTogglePublish = async (concept: DifficultConcept) => {
    try {
      await difficultConceptsService.updateConcept(concept.id, {
        is_published: !concept.is_published,
      });
      loadData(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to update concept');
    }
  };

  const handleDelete = (concept: DifficultConcept) => {
    Alert.alert(
      'Delete Concept',
      `Are you sure you want to delete "${concept.title}"? This will also delete all videos, explanations, and key points.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await difficultConceptsService.deleteConcept(concept.id);
              loadData(true);
            } catch (error) {
              Alert.alert('Error', 'Failed to delete concept');
            }
          },
        },
      ]
    );
  };

  const navigateToEdit = (conceptId?: string) => {
    router.push({
      pathname: '/subject/[id]/concept-edit',
      params: {
        id: subjectSlug,
        conceptId: conceptId || '',
        mode: conceptId ? 'edit' : 'create',
      },
    });
  };

  // Count concepts in a term
  const getTermConceptCount = (termId: string): number => {
    const termData = Object.values(groupedConcepts).find(y => y.terms[termId]);
    if (!termData) return 0;
    return Object.values(termData.terms[termId].topics).reduce(
      (sum, topic) => sum + topic.concepts.length, 0
    );
  };

  // Count concepts in a year
  const getYearConceptCount = (yearId: string): number => {
    const yearData = groupedConcepts[yearId];
    if (!yearData) return 0;
    return Object.values(yearData.terms).reduce((sum, term) => {
      return sum + Object.values(term.topics).reduce((s, t) => s + t.concepts.length, 0);
    }, 0);
  };

  const renderConceptCard = (concept: DifficultConcept) => (
    <View key={concept.id} style={styles.conceptCard}>
      <TouchableOpacity
        style={styles.conceptMain}
        onPress={() => navigateToEdit(concept.id)}
      >
        <View style={styles.conceptInfo}>
          <View style={styles.conceptHeader}>
            <Text style={styles.conceptTitle} numberOfLines={2}>
              {concept.title}
            </Text>
            {!concept.is_published && (
              <View style={styles.draftBadge}>
                <Text style={styles.draftText}>Draft</Text>
              </View>
            )}
          </View>

          {/* Content counts */}
          <View style={styles.contentCounts}>
            <View style={styles.countItem}>
              <Video size={12} color="#6366F1" />
              <Text style={styles.countText}>{concept.video_count || 0}</Text>
            </View>
            <View style={styles.countItem}>
              <FileText size={12} color="#10B981" />
              <Text style={styles.countText}>{concept.explanation_count || 0}</Text>
            </View>
            <View style={styles.countItem}>
              <Eye size={12} color="#94A3B8" />
              <Text style={styles.countText}>{concept.view_count}</Text>
            </View>
          </View>
        </View>
        <ChevronRight size={18} color="#CBD5E1" />
      </TouchableOpacity>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            concept.is_published ? styles.unpublishButton : styles.publishButton,
          ]}
          onPress={() => handleTogglePublish(concept)}
        >
          {concept.is_published ? (
            <EyeOff size={14} color="#F59E0B" />
          ) : (
            <Eye size={14} color="#10B981" />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => navigateToEdit(concept.id)}
        >
          <Edit3 size={14} color={theme.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(concept)}
        >
          <Trash2 size={14} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient colors={theme.gradient} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Brain size={20} color="#FFFFFF" />
            <Text style={styles.headerTitle}>Manage Concepts</Text>
          </View>
          <View style={{ width: 44 }} />
        </View>
        <Text style={styles.headerSubtitle}>{subjectName}</Text>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.primary}
          />
        }
      >
        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: THEME.primaryBg }]}>
              <Layers size={18} color={THEME.primary} />
            </View>
            <Text style={styles.statNumber}>{concepts.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#DCFCE7' }]}>
              <Eye size={18} color="#10B981" />
            </View>
            <Text style={styles.statNumber}>{publishedCount}</Text>
            <Text style={styles.statLabel}>Published</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
              <EyeOff size={18} color="#F59E0B" />
            </View>
            <Text style={styles.statNumber}>{draftCount}</Text>
            <Text style={styles.statLabel}>Drafts</Text>
          </View>
        </View>

        {/* View Mode Toggle */}
        <View style={styles.viewToggle}>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'syllabus' && { backgroundColor: theme.primary }]}
            onPress={() => setViewMode('syllabus')}
          >
            <BookOpen size={16} color={viewMode === 'syllabus' ? '#FFF' : '#64748B'} />
            <Text style={[styles.viewToggleText, viewMode === 'syllabus' && styles.viewToggleTextActive]}>
              By Topic ({topicConceptCount})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleBtn, viewMode === 'general' && { backgroundColor: theme.primary }]}
            onPress={() => setViewMode('general')}
          >
            <Sparkles size={16} color={viewMode === 'general' ? '#FFF' : '#64748B'} />
            <Text style={[styles.viewToggleText, viewMode === 'general' && styles.viewToggleTextActive]}>
              General ({generalConceptCount})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Syllabus View - Grouped by Year > Term > Topic */}
        {viewMode === 'syllabus' && (
          <View style={styles.groupedList}>
            {syllabusYears.map(year => {
              const yearConceptCount = getYearConceptCount(year.id);
              const isYearExpanded = expandedYears.has(year.id);
              
              return (
                <View key={year.id} style={styles.yearSection}>
                  {/* Year Header */}
                  <TouchableOpacity
                    style={styles.yearHeader}
                    onPress={() => toggleYear(year.id)}
                  >
                    <View style={styles.yearHeaderLeft}>
                      <View style={[styles.yearIcon, { backgroundColor: theme.light }]}>
                        <Calendar size={18} color={theme.primary} />
                      </View>
                      <View>
                        <Text style={styles.yearTitle}>{year.name}</Text>
                        <Text style={styles.yearSubtitle}>
                          {yearConceptCount} concept{yearConceptCount !== 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>
                    <ChevronDown 
                      size={20} 
                      color="#64748B" 
                      style={{ transform: [{ rotate: isYearExpanded ? '180deg' : '0deg' }] }}
                    />
                  </TouchableOpacity>

                  {/* Terms */}
                  {isYearExpanded && (
                    <View style={styles.termsContainer}>
                      {(year.terms || []).map(term => {
                        const termConceptCount = getTermConceptCount(term.id);
                        const isTermExpanded = expandedTerms.has(term.id);
                        const termTopics = groupedConcepts[year.id]?.terms[term.id]?.topics || {};
                        const hasTopics = Object.keys(termTopics).length > 0;

                        if (!hasTopics && termConceptCount === 0) return null;

                        return (
                          <View key={term.id} style={styles.termSection}>
                            {/* Term Header */}
                            <TouchableOpacity
                              style={styles.termHeader}
                              onPress={() => toggleTerm(term.id)}
                            >
                              <View style={styles.termHeaderLeft}>
                                <FolderOpen size={16} color="#64748B" />
                                <Text style={styles.termTitle}>{term.name}</Text>
                                <View style={styles.termBadge}>
                                  <Text style={styles.termBadgeText}>{termConceptCount}</Text>
                                </View>
                              </View>
                              <ChevronDown 
                                size={18} 
                                color="#94A3B8" 
                                style={{ transform: [{ rotate: isTermExpanded ? '180deg' : '0deg' }] }}
                              />
                            </TouchableOpacity>

                            {/* Topics */}
                            {isTermExpanded && hasTopics && (
                              <View style={styles.topicsContainer}>
                                {Object.entries(termTopics).map(([topicId, topicData]) => {
                                  const isTopicExpanded = expandedTopics.has(topicId);
                                  
                                  return (
                                    <View key={topicId} style={styles.topicSection}>
                                      {/* Topic Header */}
                                      <TouchableOpacity
                                        style={styles.topicHeader}
                                        onPress={() => toggleTopic(topicId)}
                                      >
                                        <View style={styles.topicHeaderLeft}>
                                          <View style={styles.topicDot} />
                                          <Text style={styles.topicTitle} numberOfLines={1}>
                                            {topicData.topicTitle}
                                          </Text>
                                          <View style={[styles.topicBadge, { backgroundColor: theme.light }]}>
                                            <Text style={[styles.topicBadgeText, { color: theme.primary }]}>
                                              {topicData.concepts.length}
                                            </Text>
                                          </View>
                                        </View>
                                        <ChevronDown 
                                          size={16} 
                                          color="#CBD5E1" 
                                          style={{ transform: [{ rotate: isTopicExpanded ? '180deg' : '0deg' }] }}
                                        />
                                      </TouchableOpacity>

                                      {/* Concepts under topic */}
                                      {isTopicExpanded && (
                                        <View style={styles.conceptsContainer}>
                                          {topicData.concepts.map(renderConceptCard)}
                                        </View>
                                      )}
                                    </View>
                                  );
                                })}
                              </View>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              );
            })}

            {topicConceptCount === 0 && (
              <View style={styles.emptyState}>
                <BookOpen size={48} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No Topic Concepts</Text>
                <Text style={styles.emptyText}>
                  Add concepts linked to syllabus topics
                </Text>
              </View>
            )}
          </View>
        )}

        {/* General View - Grouped by Category */}
        {viewMode === 'general' && (
          <View style={styles.groupedList}>
            {generalGroups.map(group => {
              const isExpanded = expandedCategories.has(group.category);
              
              return (
                <View key={group.category} style={styles.categorySection}>
                  {/* Category Header */}
                  <TouchableOpacity
                    style={styles.categoryHeader}
                    onPress={() => toggleCategory(group.category)}
                  >
                    <View style={styles.categoryHeaderLeft}>
                      <View style={[styles.categoryIcon, { backgroundColor: '#FEF3C7' }]}>
                        <Sparkles size={18} color="#D97706" />
                      </View>
                      <View>
                        <Text style={styles.categoryTitle}>{group.category}</Text>
                        <Text style={styles.categorySubtitle}>
                          {group.concepts.length} concept{group.concepts.length !== 1 ? 's' : ''}
                        </Text>
                      </View>
                    </View>
                    <ChevronDown 
                      size={20} 
                      color="#64748B" 
                      style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }}
                    />
                  </TouchableOpacity>

                  {/* Concepts */}
                  {isExpanded && (
                    <View style={styles.conceptsContainer}>
                      {group.concepts.map(renderConceptCard)}
                    </View>
                  )}
                </View>
              );
            })}

            {generalGroups.length === 0 && (
              <View style={styles.emptyState}>
                <Sparkles size={48} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No General Concepts</Text>
                <Text style={styles.emptyText}>
                  Add concepts that apply across all topics
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => navigateToEdit()}
      >
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.surface,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 12,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.white,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: THEME.textPrimary,
  },
  statLabel: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  viewToggle: {
    flexDirection: 'row',
    backgroundColor: THEME.white,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  viewToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleTextActive: {
    color: '#FFFFFF',
  },
  groupedList: {
    gap: 12,
  },
  // Year styles
  yearSection: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  yearHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  yearHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  yearIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yearTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  yearSubtitle: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  termsContainer: {
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  // Term styles
  termSection: {
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FAFAFA',
  },
  termHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  termTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  termBadge: {
    backgroundColor: THEME.primaryBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  termBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.primary,
  },
  topicsContainer: {
    paddingLeft: 16,
  },
  // Topic styles
  topicSection: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  topicHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingRight: 16,
    paddingLeft: 8,
  },
  topicHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  topicDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#CBD5E1',
  },
  topicTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: THEME.textPrimary,
    flex: 1,
  },
  topicBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  topicBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  conceptsContainer: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 8,
  },
  // Category styles
  categorySection: {
    backgroundColor: THEME.white,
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
    justifyContent: 'space-between',
    padding: 14,
  },
  categoryHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  categorySubtitle: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  // Concept card styles
  conceptCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  conceptMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  conceptInfo: {
    flex: 1,
  },
  conceptHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  conceptTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
    lineHeight: 18,
  },
  draftBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  draftText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#D97706',
    textTransform: 'uppercase',
  },
  contentCounts: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  countItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  countText: {
    fontSize: 11,
    color: THEME.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  publishButton: {
    backgroundColor: '#D1FAE5',
  },
  unpublishButton: {
    backgroundColor: '#FEF3C7',
  },
  editButton: {
    backgroundColor: '#EDE9FE',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: Platform.OS === 'ios' ? 34 : 24,
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});
