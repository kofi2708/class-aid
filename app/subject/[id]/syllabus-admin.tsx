import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import {
  ArrowLeft,
  Plus,
  Edit3,
  Trash2,
  ChevronRight,
  ChevronDown,
  GraduationCap,
  Layers,
  BookOpen,
  Clock,
  Target,
  AlertCircle,
  RefreshCw,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { syllabusService, SyllabusYear, SyllabusTerm, SyllabusTopic } from '@/lib/supabase';

const THEME = {
  primary: '#059669',
  primaryLight: '#10B981',
  primaryBg: '#ECFDF5',
  slate: '#1E293B',
  danger: '#EF4444',
  dangerBg: '#FEE2E2',
  warning: '#F59E0B',
  warningBg: '#FEF3C7',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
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

export default function SyllabusAdminScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const subjectSlug = id as string;
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syllabus, setSyllabus] = useState<SyllabusYear[]>([]);
  const [expandedYears, setExpandedYears] = useState<Set<string>>(new Set());
  const [expandedTerms, setExpandedTerms] = useState<Set<string>>(new Set());

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadSyllabus();
    }, [subjectSlug])
  );

  const loadSyllabus = async () => {
    try {
      if (!refreshing) setLoading(true);
      const data = await syllabusService.getSyllabusForSubject(subjectSlug);
      setSyllabus(data);
      
      // Expand all years by default
      if (data.length > 0 && expandedYears.size === 0) {
        setExpandedYears(new Set(data.map(y => y.id)));
      }
    } catch (error) {
      console.log('Error loading syllabus:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSyllabus();
  };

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

  // Navigation helpers
  const navigateToEdit = (
    editType: 'year' | 'term' | 'topic',
    editId?: string,
    parentId?: string
  ) => {
    router.push({
      pathname: `/subject/${subjectSlug}/syllabus-edit`,
      params: { editType, editId, parentId },
    });
  };

  const handleDelete = async (
    type: 'year' | 'term' | 'topic',
    item: SyllabusYear | SyllabusTerm | SyllabusTopic
  ) => {
    const doDelete = async () => {
      try {
        if (type === 'year') {
          await syllabusService.deleteYear(item.id);
        } else if (type === 'term') {
          await syllabusService.deleteTerm(item.id);
        } else {
          await syllabusService.deleteTopic(item.id);
        }
        loadSyllabus();
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to delete');
      }
    };

    const itemName = 'title' in item ? item.title : item.name;
    const message = type === 'year'
      ? `Delete "${itemName}"? This will delete all terms and topics within.`
      : type === 'term'
      ? `Delete "${itemName}"? This will delete all topics within.`
      : `Delete topic "${itemName}"?`;

    if (Platform.OS === 'web') {
      if (window.confirm(message)) doDelete();
    } else {
      Alert.alert('Delete', message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  // Stats
  const totalYears = syllabus.length;
  const totalTerms = syllabus.reduce((acc, y) => acc + (y.terms?.length || 0), 0);
  const totalTopics = syllabus.reduce(
    (acc, y) => acc + (y.terms?.reduce((t, term) => t + (term.topics?.length || 0), 0) || 0),
    0
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.primary} />
          <Text style={styles.loadingText}>Loading syllabus...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[THEME.slate, '#334155']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>Syllabus Manager</Text>
          <Text style={styles.headerSubtitle}>{subjectName}</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
          <RefreshCw size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={THEME.primary}
          />
        }
      >
        {/* Stats Card */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <GraduationCap size={20} color={THEME.primary} />
            <Text style={styles.statNumber}>{totalYears}</Text>
            <Text style={styles.statLabel}>Years</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Layers size={20} color={THEME.primary} />
            <Text style={styles.statNumber}>{totalTerms}</Text>
            <Text style={styles.statLabel}>Terms</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <BookOpen size={20} color={THEME.primary} />
            <Text style={styles.statNumber}>{totalTopics}</Text>
            <Text style={styles.statLabel}>Topics</Text>
          </View>
        </View>

        {/* Empty State */}
        {syllabus.length === 0 && (
          <View style={styles.emptyCard}>
            <AlertCircle size={40} color={THEME.warning} />
            <Text style={styles.emptyTitle}>No Syllabus Data</Text>
            <Text style={styles.emptyText}>
              Start by adding a year, then add terms and topics within each year.
            </Text>
            <TouchableOpacity
              style={styles.emptyAddButton}
              onPress={() => navigateToEdit('year')}
            >
              <Plus size={20} color="#FFFFFF" />
              <Text style={styles.emptyAddButtonText}>Add First Year</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Years List */}
        {syllabus.map((year) => (
          <View key={year.id} style={styles.yearCard}>
            {/* Year Header */}
            <TouchableOpacity
              style={styles.yearHeader}
              onPress={() => toggleYear(year.id)}
              activeOpacity={0.7}
            >
              <View style={styles.yearIcon}>
                <GraduationCap size={20} color="#FFFFFF" />
              </View>
              <View style={styles.yearInfo}>
                <Text style={styles.yearName}>{year.name}</Text>
                <Text style={styles.yearMeta}>
                  {year.terms?.length || 0} terms • {
                    (year.terms || []).reduce((acc, t) => acc + (t.topics?.length || 0), 0)
                  } topics
                </Text>
              </View>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => navigateToEdit('year', year.id)}
              >
                <Edit3 size={16} color={THEME.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete('year', year)}
              >
                <Trash2 size={16} color={THEME.danger} />
              </TouchableOpacity>
              {expandedYears.has(year.id) ? (
                <ChevronDown size={22} color={THEME.textSecondary} />
              ) : (
                <ChevronRight size={22} color={THEME.textSecondary} />
              )}
            </TouchableOpacity>

            {/* Year Content (Terms) */}
            {expandedYears.has(year.id) && (
              <View style={styles.yearContent}>
                {(year.terms || []).map((term) => (
                  <View key={term.id} style={styles.termCard}>
                    {/* Term Header */}
                    <TouchableOpacity
                      style={styles.termHeader}
                      onPress={() => toggleTerm(term.id)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.termIcon}>
                        <Layers size={16} color={THEME.primary} />
                      </View>
                      <View style={styles.termInfo}>
                        <Text style={styles.termName}>{term.name}</Text>
                        {term.description && (
                          <Text style={styles.termDescription} numberOfLines={1}>
                            {term.description}
                          </Text>
                        )}
                      </View>
                      <View style={styles.termTopicBadge}>
                        <Text style={styles.termTopicCount}>{term.topics?.length || 0}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.editBtnSmall}
                        onPress={() => navigateToEdit('term', term.id, year.id)}
                      >
                        <Edit3 size={14} color={THEME.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteBtnSmall}
                        onPress={() => handleDelete('term', term)}
                      >
                        <Trash2 size={14} color={THEME.danger} />
                      </TouchableOpacity>
                      {expandedTerms.has(term.id) ? (
                        <ChevronDown size={18} color={THEME.textSecondary} />
                      ) : (
                        <ChevronRight size={18} color={THEME.textSecondary} />
                      )}
                    </TouchableOpacity>

                    {/* Term Content (Topics) */}
                    {expandedTerms.has(term.id) && (
                      <View style={styles.termContent}>
                        {(term.topics || []).map((topic, index) => (
                          <TouchableOpacity
                            key={topic.id}
                            style={styles.topicItem}
                            onPress={() => navigateToEdit('topic', topic.id, term.id)}
                            activeOpacity={0.7}
                          >
                            <View style={styles.topicNumber}>
                              <Text style={styles.topicNumberText}>{index + 1}</Text>
                            </View>
                            <View style={styles.topicInfo}>
                              <Text style={styles.topicTitle}>{topic.title}</Text>
                              {topic.description && (
                                <Text style={styles.topicDescription} numberOfLines={1}>
                                  {topic.description}
                                </Text>
                              )}
                              <View style={styles.topicMeta}>
                                <Clock size={12} color={THEME.textSecondary} />
                                <Text style={styles.topicDuration}>
                                  {topic.duration || '2 weeks'}
                                </Text>
                                {topic.objectives && topic.objectives.length > 0 && (
                                  <>
                                    <Target size={12} color={THEME.textSecondary} />
                                    <Text style={styles.topicObjectives}>
                                      {topic.objectives.length} objectives
                                    </Text>
                                  </>
                                )}
                              </View>
                            </View>
                            <ChevronRight size={18} color={THEME.textSecondary} />
                          </TouchableOpacity>
                        ))}

                        {/* Add Topic Button */}
                        <TouchableOpacity
                          style={styles.addButton}
                          onPress={() => navigateToEdit('topic', undefined, term.id)}
                        >
                          <Plus size={16} color={THEME.primary} />
                          <Text style={styles.addButtonText}>Add Topic</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}

                {/* Add Term Button */}
                <TouchableOpacity
                  style={styles.addTermButton}
                  onPress={() => navigateToEdit('term', undefined, year.id)}
                >
                  <Plus size={18} color={THEME.primary} />
                  <Text style={styles.addTermButtonText}>Add Term</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}

        {/* Add Year Button */}
        {syllabus.length > 0 && (
          <TouchableOpacity
            style={styles.addYearButton}
            onPress={() => navigateToEdit('year')}
          >
            <Plus size={22} color={THEME.primary} />
            <Text style={styles.addYearButtonText}>Add Year</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: THEME.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  scrollView: {
    flex: 1,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: THEME.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    backgroundColor: THEME.border,
    marginHorizontal: 16,
  },
  emptyCard: {
    backgroundColor: THEME.white,
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 22,
  },
  emptyAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  emptyAddButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  yearCard: {
    backgroundColor: THEME.white,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  yearHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: THEME.primaryBg,
    gap: 8,
  },
  yearIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yearInfo: {
    flex: 1,
    marginLeft: 4,
  },
  yearName: {
    fontSize: 17,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  yearMeta: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: THEME.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: THEME.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yearContent: {
    padding: 16,
    paddingTop: 8,
  },
  termCard: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  termIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: THEME.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  termInfo: {
    flex: 1,
  },
  termName: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  termDescription: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  termTopicBadge: {
    backgroundColor: THEME.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  termTopicCount: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  editBtnSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: THEME.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.border,
  },
  deleteBtnSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: THEME.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  termContent: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  topicNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: THEME.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topicNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.primary,
  },
  topicInfo: {
    flex: 1,
  },
  topicTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  topicDescription: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 3,
  },
  topicMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 5,
  },
  topicDuration: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginRight: 10,
  },
  topicObjectives: {
    fontSize: 11,
    color: THEME.textSecondary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: THEME.primary,
    borderRadius: 10,
    paddingVertical: 12,
    gap: 6,
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.primary,
  },
  addTermButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: THEME.primary,
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
    marginTop: 4,
  },
  addTermButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.primary,
  },
  addYearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.white,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: THEME.primary,
    borderRadius: 16,
    paddingVertical: 18,
    marginHorizontal: 16,
    marginTop: 16,
    gap: 10,
  },
  addYearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.primary,
  },
});
