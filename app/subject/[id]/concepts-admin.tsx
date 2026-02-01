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
  Edit3,
  Trash2,
  Eye,
  EyeOff,
  Video,
  FileText,
  Layers,
  BookOpen,
  Sparkles,
  Link2,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  difficultConceptsService, 
  DifficultConcept,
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

const difficultyColors = {
  easy: { bg: '#DCFCE7', text: '#166534' },
  medium: { bg: '#FEF3C7', text: '#92400E' },
  hard: { bg: '#FEE2E2', text: '#991B1B' },
};

type ConceptType = 'all' | 'topic' | 'general';

export default function ConceptsAdminScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [concepts, setConcepts] = useState<DifficultConcept[]>([]);
  const [filter, setFilter] = useState<ConceptType>('all');

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  const loadConcepts = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await difficultConceptsService.getAllConceptsForAdmin(subjectSlug);
      setConcepts(data);
    } catch (error) {
      console.error('Error loading concepts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [subjectSlug]);

  useFocusEffect(
    useCallback(() => {
      loadConcepts();
    }, [loadConcepts])
  );

  const onRefresh = useCallback(() => {
    loadConcepts(true);
  }, [loadConcepts]);

  const handleTogglePublish = async (concept: DifficultConcept) => {
    try {
      await difficultConceptsService.updateConcept(concept.id, {
        is_published: !concept.is_published,
      });
      loadConcepts(true);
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
              loadConcepts(true);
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

  const filteredConcepts = concepts.filter(c => {
    if (filter === 'all') return true;
    if (filter === 'topic') return !!c.topic_id;
    if (filter === 'general') return !c.topic_id;
    return true;
  });

  const topicConcepts = concepts.filter(c => c.topic_id);
  const generalConcepts = concepts.filter(c => !c.topic_id);
  const publishedCount = concepts.filter(c => c.is_published).length;
  const draftCount = concepts.filter(c => !c.is_published).length;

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
              <Layers size={20} color={THEME.primary} />
            </View>
            <Text style={styles.statNumber}>{concepts.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#DCFCE7' }]}>
              <Eye size={20} color="#10B981" />
            </View>
            <Text style={styles.statNumber}>{publishedCount}</Text>
            <Text style={styles.statLabel}>Published</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
              <EyeOff size={20} color="#F59E0B" />
            </View>
            <Text style={styles.statNumber}>{draftCount}</Text>
            <Text style={styles.statLabel}>Drafts</Text>
          </View>
        </View>

        {/* Type Filter */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterPill, filter === 'all' && { backgroundColor: theme.primary }]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
              All ({concepts.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterPill, filter === 'topic' && { backgroundColor: theme.primary }]}
            onPress={() => setFilter('topic')}
          >
            <BookOpen size={14} color={filter === 'topic' ? '#FFF' : '#64748B'} />
            <Text style={[styles.filterText, filter === 'topic' && styles.filterTextActive]}>
              Topic ({topicConcepts.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterPill, filter === 'general' && { backgroundColor: theme.primary }]}
            onPress={() => setFilter('general')}
          >
            <Sparkles size={14} color={filter === 'general' ? '#FFF' : '#64748B'} />
            <Text style={[styles.filterText, filter === 'general' && styles.filterTextActive]}>
              General ({generalConcepts.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Concepts List */}
        {filteredConcepts.length === 0 ? (
          <View style={styles.emptyState}>
            <Brain size={48} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No Concepts Yet</Text>
            <Text style={styles.emptyText}>
              Add difficult concepts to help students understand challenging topics
            </Text>
          </View>
        ) : (
          <View style={styles.conceptsList}>
            {filteredConcepts.map((concept) => {
              const diff = difficultyColors[concept.difficulty_level] || difficultyColors.medium;
              const isTopicBased = !!concept.topic_id;

              return (
                <View key={concept.id} style={styles.conceptCard}>
                  {/* Type Indicator */}
                  <View style={[
                    styles.typeIndicator,
                    { backgroundColor: isTopicBased ? '#DBEAFE' : '#FEF3C7' },
                  ]}>
                    {isTopicBased ? (
                      <Link2 size={14} color="#1D4ED8" />
                    ) : (
                      <Sparkles size={14} color="#D97706" />
                    )}
                  </View>

                  <TouchableOpacity
                    style={styles.conceptMain}
                    onPress={() => navigateToEdit(concept.id)}
                  >
                    <View style={styles.conceptInfo}>
                      <View style={styles.conceptHeader}>
                        <Text style={styles.conceptTitle} numberOfLines={2}>
                          {concept.title}
                        </Text>
                        <View style={[styles.diffBadge, { backgroundColor: diff.bg }]}>
                          <Text style={[styles.diffText, { color: diff.text }]}>
                            {concept.difficulty_level}
                          </Text>
                        </View>
                      </View>

                      {/* Topic or Category */}
                      <View style={styles.conceptMeta}>
                        {isTopicBased ? (
                          <>
                            <BookOpen size={12} color="#1D4ED8" />
                            <Text style={[styles.metaText, { color: '#1D4ED8' }]}>
                              {concept.topic_title || 'Linked to topic'}
                            </Text>
                            {concept.year_name && (
                              <Text style={styles.metaSubtext}>• {concept.year_name}</Text>
                            )}
                          </>
                        ) : (
                          <>
                            <Sparkles size={12} color="#D97706" />
                            <Text style={[styles.metaText, { color: '#D97706' }]}>
                              {concept.category || 'General'}
                            </Text>
                          </>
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
                    <ChevronRight size={20} color="#CBD5E1" />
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
                        <EyeOff size={16} color="#F59E0B" />
                      ) : (
                        <Eye size={16} color="#10B981" />
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.editButton]}
                      onPress={() => navigateToEdit(concept.id)}
                    >
                      <Edit3 size={16} color={theme.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDelete(concept)}
                    >
                      <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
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
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: THEME.white,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: THEME.white,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  filterTextActive: {
    color: '#FFFFFF',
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
  conceptsList: {
    gap: 12,
  },
  conceptCard: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  typeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  conceptMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    paddingTop: 8,
  },
  conceptInfo: {
    flex: 1,
  },
  conceptHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  conceptTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
    lineHeight: 20,
  },
  diffBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  diffText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  conceptMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  metaSubtext: {
    fontSize: 12,
    color: THEME.textSecondary,
  },
  contentCounts: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 10,
  },
  countItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  countText: {
    fontSize: 12,
    color: THEME.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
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
