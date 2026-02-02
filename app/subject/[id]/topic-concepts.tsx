import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  StatusBar,
  Animated,
  Platform,
  RefreshControl,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  ArrowLeft,
  Puzzle,
  Play,
  BookOpen,
  ChevronRight,
  Lightbulb,
  Video,
  FileText,
  FolderOpen,
  Zap,
  Plus,
  Settings,
  GraduationCap,
  Target,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  difficultConceptsService, 
  syllabusService,
  DifficultConcept,
  SyllabusTopic,
} from '@/lib/supabase';

const { width } = Dimensions.get('window');

// Theme - elegant orange accent
const THEME = {
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  primary: '#D97706',
  primaryLight: '#FBBF24',
  primaryBg: '#FEF3C7',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
};

// Difficulty colors - subtle and clean
const difficultyConfig: Record<string, { color: string; label: string }> = {
  easy: { color: '#22C55E', label: 'Easy' },
  medium: { color: '#F59E0B', label: 'Medium' },
  hard: { color: '#EF4444', label: 'Hard' },
};

// Clean Concept Row Component - Simple and Elegant
interface ConceptRowProps {
  concept: DifficultConcept;
  index: number;
  onPress: () => void;
  isLast: boolean;
}

const ConceptRow = ({ concept, index, onPress, isLast }: ConceptRowProps) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(15)).current;

  const difficulty = difficultyConfig[concept.difficulty_level] || difficultyConfig.medium;
  const hasVideos = (concept.video_count || 0) > 0;
  const hasExplanations = (concept.explanation_count || 0) > 0;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.conceptRow,
        !isLast && styles.conceptRowBorder,
        { opacity: fadeAnim, transform: [{ translateX: slideAnim }] },
      ]}
    >
      <TouchableOpacity
        style={styles.conceptRowTouchable}
        onPress={onPress}
        activeOpacity={0.6}
      >
        {/* Left: Number with difficulty color */}
        <View style={[styles.conceptNumber, { backgroundColor: difficulty.color }]}>
          <Text style={styles.conceptNumberText}>{index + 1}</Text>
        </View>

        {/* Middle: Content */}
        <View style={styles.conceptInfo}>
          <Text style={styles.conceptTitle} numberOfLines={2}>
            {concept.title}
          </Text>
          
          {/* Content indicators - subtle inline */}
          <View style={styles.conceptMeta}>
            {hasExplanations && (
              <View style={styles.metaItem}>
                <FileText size={12} color={THEME.textMuted} />
                <Text style={styles.metaText}>Guide</Text>
              </View>
            )}
            {hasVideos && (
              <View style={styles.metaItem}>
                <Play size={12} color={THEME.textMuted} fill={THEME.textMuted} />
                <Text style={styles.metaText}>{concept.video_count} video{concept.video_count !== 1 ? 's' : ''}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Right: Arrow */}
        <ChevronRight size={18} color="#CBD5E1" />
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function TopicConceptsScreen() {
  const { id, topicId, topicTitle, termName } = useLocalSearchParams<{ 
    id: string; 
    topicId: string;
    topicTitle: string;
    termName: string;
  }>();
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [concepts, setConcepts] = useState<DifficultConcept[]>([]);
  const [topic, setTopic] = useState<SyllabusTopic | null>(null);

  const subjectSlug = id as string;
  const decodedTopicTitle = topicTitle ? decodeURIComponent(topicTitle) : 'Topic';
  const decodedTermName = termName ? decodeURIComponent(termName) : '';

  const loadData = useCallback(async () => {
    try {
      // Load concepts for this topic
      const conceptsData = await difficultConceptsService.getConceptsForTopic(topicId);
      setConcepts(conceptsData);
    } catch (error) {
      console.error('Error loading topic concepts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [topicId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      if (!loading) {
        loadData();
      }
    }, [loading, loadData])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const navigateToConceptDetail = (conceptId: string) => {
    router.push({
      pathname: '/subject/[id]/concept-detail',
      params: { id: subjectSlug, conceptId },
    });
  };

  const navigateToAdmin = () => {
    router.push({
      pathname: '/subject/[id]/concepts-admin',
      params: { id: subjectSlug, topicId },
    });
  };

  // Stats
  const totalConcepts = concepts.length;
  const totalVideos = concepts.reduce((sum, c) => sum + (c.video_count || 0), 0);

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={THEME.primary} />
        <Text style={styles.loadingText}>Loading concepts...</Text>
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
            onRefresh={onRefresh}
            tintColor={THEME.primary}
            colors={[THEME.primary]}
          />
        }
      >
        {/* Compact Header */}
        <LinearGradient
          colors={[THEME.slate, THEME.slateMid]}
          style={styles.header}
        >
          {/* Nav Row */}
          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={20} color="#FFFFFF" strokeWidth={2.5} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.adminButton} onPress={navigateToAdmin}>
              <Settings size={18} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Topic Info */}
          <View style={styles.headerContent}>
            {decodedTermName && (
              <Text style={styles.termLabel}>{decodedTermName}</Text>
            )}
            <Text style={styles.headerTitle} numberOfLines={2}>
              {decodedTopicTitle}
            </Text>
            
            {/* Inline Stats */}
            <View style={styles.statsInline}>
              <View style={styles.statChip}>
                <Puzzle size={14} color={THEME.primaryLight} />
                <Text style={styles.statChipText}>{totalConcepts} concept{totalConcepts !== 1 ? 's' : ''}</Text>
              </View>
              {totalVideos > 0 && (
                <View style={styles.statChip}>
                  <Play size={14} color="#A78BFA" fill="#A78BFA" />
                  <Text style={styles.statChipText}>{totalVideos} video{totalVideos !== 1 ? 's' : ''}</Text>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>

        {/* Main Content */}
        <View style={styles.content}>
          {concepts.length === 0 ? (
            /* Empty State */
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Target size={32} color={THEME.primary} />
              </View>
              <Text style={styles.emptyTitle}>No Concepts Yet</Text>
              <Text style={styles.emptyText}>
                Difficult concepts for this topic will appear here once added.
              </Text>
              <TouchableOpacity style={styles.addButton} onPress={navigateToAdmin}>
                <Plus size={18} color="#FFFFFF" />
                <Text style={styles.addButtonText}>Add First Concept</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Concepts List Card */
            <View style={styles.conceptsCard}>
              <View style={styles.conceptsCardHeader}>
                <FolderOpen size={18} color={THEME.primary} />
                <Text style={styles.conceptsCardTitle}>Concepts to Master</Text>
              </View>
              
              <View style={styles.conceptsList}>
                {concepts.map((concept, index) => (
                  <ConceptRow
                    key={concept.id}
                    concept={concept}
                    index={index}
                    isLast={index === concepts.length - 1}
                    onPress={() => navigateToConceptDetail(concept.id)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Tip - only if there are concepts */}
          {concepts.length > 0 && (
            <View style={styles.tipBanner}>
              <Zap size={16} color={THEME.primary} />
              <Text style={styles.tipText}>
                Read the guide first, then watch videos for visual examples
              </Text>
            </View>
          )}
        </View>

        <View style={{ height: 30 }} />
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
    marginTop: 16,
    fontSize: 15,
    color: THEME.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  // Compact Header
  header: {
    paddingTop: Platform.OS === 'android' ? 44 : 8,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  adminButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {},
  termLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.primaryLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 28,
    marginBottom: 12,
  },
  statsInline: {
    flexDirection: 'row',
    gap: 12,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  // Content
  content: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -16,
    paddingTop: 20,
    paddingHorizontal: 16,
    minHeight: 400,
  },
  // Concepts Card - Single white card containing all concepts
  conceptsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  conceptsCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  conceptsCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  conceptsList: {},
  // Concept Row - Clean list item style
  conceptRow: {
    paddingHorizontal: 16,
  },
  conceptRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  conceptRowTouchable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
  },
  conceptNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  conceptNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  conceptInfo: {
    flex: 1,
  },
  conceptTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textPrimary,
    lineHeight: 20,
    marginBottom: 3,
  },
  conceptMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: THEME.textMuted,
  },
  metaTextMuted: {
    fontSize: 12,
    color: '#CBD5E1',
    fontStyle: 'italic',
  },
  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 32,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: THEME.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: THEME.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Tip banner - simple inline
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: THEME.primaryBg,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 16,
  },
  tipText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
  },
});
