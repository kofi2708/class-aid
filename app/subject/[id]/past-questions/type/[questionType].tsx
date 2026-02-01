import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Dimensions,
  TextInput,
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  ChevronRight,
  BookOpen,
  Lightbulb,
  FileText,
  Search,
  Layers,
  Clock,
  CheckCircle,
  List,
  PenTool,
  FlaskConical,
  TrendingUp,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getTopicsForSubject, addDataChangeListener, loadFromDatabase, Topic, QuestionType } from '@/lib/pastQuestionsData';

const { width } = Dimensions.get('window');

// Subject color mapping with gradients
const subjectThemes: Record<string, {
  primary: string;
  secondary: string;
  accent: string;
  light: string;
  gradient: [string, string, string];
}> = {
  'elective-mathematics': {
    primary: '#22592d',
    secondary: '#2E7D32',
    accent: '#4CAF50',
    light: '#E8F5E9',
    gradient: ['#22592d', '#2E7D32', '#388E3C'],
  },
  'integrated-science': {
    primary: '#0D47A1',
    secondary: '#1565C0',
    accent: '#42A5F5',
    light: '#E3F2FD',
    gradient: ['#0D47A1', '#1565C0', '#1976D2'],
  },
  'core-mathematics': {
    primary: '#E65100',
    secondary: '#F57C00',
    accent: '#FF9800',
    light: '#FFF3E0',
    gradient: ['#E65100', '#F57C00', '#FF9800'],
  },
  'elective-biology': {
    primary: '#1B5E20',
    secondary: '#2E7D32',
    accent: '#66BB6A',
    light: '#E8F5E9',
    gradient: ['#1B5E20', '#2E7D32', '#43A047'],
  },
  'elective-chemistry': {
    primary: '#6A1B9A',
    secondary: '#8E24AA',
    accent: '#AB47BC',
    light: '#F3E5F5',
    gradient: ['#6A1B9A', '#8E24AA', '#9C27B0'],
  },
  'elective-physics': {
    primary: '#B71C1C',
    secondary: '#D32F2F',
    accent: '#EF5350',
    light: '#FFEBEE',
    gradient: ['#B71C1C', '#C62828', '#D32F2F'],
  },
};

// Question type themes
const questionTypeThemes: Record<QuestionType, {
  gradient: [string, string];
  icon: React.ReactNode;
  title: string;
  description: string;
}> = {
  'objective': {
    gradient: ['#3B82F6', '#1D4ED8'],
    icon: <List size={24} color="#FFFFFF" />,
    title: 'Objective Questions',
    description: 'Multiple choice questions',
  },
  'essay': {
    gradient: ['#8B5CF6', '#6D28D9'],
    icon: <PenTool size={24} color="#FFFFFF" />,
    title: 'Essay Questions',
    description: 'Structured & free-response questions',
  },
  'practical': {
    gradient: ['#10B981', '#059669'],
    icon: <FlaskConical size={24} color="#FFFFFF" />,
    title: 'Practical Questions',
    description: 'Laboratory & experiment-based questions',
  },
};

// Subject names
const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
};

interface TopicCardProps {
  topic: Topic;
  theme: typeof subjectThemes[string];
  onPress: () => void;
  index: number;
}

const TopicCard = ({ topic, theme, onPress, index }: TopicCardProps) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        delay: index * 80,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay: index * 80,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      tension: 100,
      friction: 10,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 3,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const getDifficultyLevel = () => {
    if (topic.questionsCount > 30) return { label: 'Advanced', color: '#FF6B6B' };
    if (topic.questionsCount > 20) return { label: 'Intermediate', color: '#FFB84D' };
    return { label: 'Beginner', color: '#51CF66' };
  };

  const difficulty = getDifficultyLevel();

  return (
    <Animated.View
      style={[
        styles.topicCardWrapper,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        <View style={styles.topicCard}>
          <View style={[styles.topicAccentBar, { backgroundColor: theme.primary }]} />

          <View style={styles.topicCardContent}>
            <View style={[styles.topicIconContainer, { backgroundColor: theme.light }]}>
              <Text style={[styles.topicIconText, { color: theme.primary }]}>{topic.icon}</Text>
            </View>

            <View style={styles.topicInfo}>
              <Text style={styles.topicTitle}>{topic.title}</Text>

              <View style={styles.topicMetaRow}>
                <View style={styles.topicMetaItem}>
                  <FileText size={13} color="#6B7280" />
                  <Text style={styles.topicMetaText}>{topic.questionsCount} Qs</Text>
                </View>
                <View style={styles.topicMetaDivider} />
                <View style={styles.topicMetaItem}>
                  <Clock size={13} color="#6B7280" />
                  <Text style={styles.topicMetaText}>{topic.yearsAvailable.length} Years</Text>
                </View>
              </View>

              <View style={[styles.difficultyBadge, { backgroundColor: difficulty.color + '15' }]}>
                <View style={[styles.difficultyDot, { backgroundColor: difficulty.color }]} />
                <Text style={[styles.difficultyText, { color: difficulty.color }]}>{difficulty.label}</Text>
              </View>
            </View>

            <View style={[styles.topicArrowContainer, { backgroundColor: theme.light }]}>
              <ChevronRight size={20} color={theme.primary} strokeWidth={2.5} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function QuestionTypeScreen() {
  const { id, questionType } = useLocalSearchParams<{ id: string; questionType: string }>();
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'popular'>('all');
  const headerAnim = useRef(new Animated.Value(0)).current;

  const subjectSlug = id as string;
  const qType = questionType as QuestionType;
  const theme = subjectThemes[subjectSlug] || subjectThemes['elective-mathematics'];
  const subjectName = subjectNames[subjectSlug] || 'Subject';
  const typeTheme = questionTypeThemes[qType] || questionTypeThemes['objective'];

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const loadTopics = () => {
      console.log('Loading topics for subject:', subjectSlug, 'type:', qType);
      const allTopics = getTopicsForSubject(subjectSlug);
      const filteredByType = allTopics.filter(t => t.questionType === qType);
      console.log('Topics found:', filteredByType.length);
      setTopics(filteredByType);
      setLoading(false);
    };

    loadFromDatabase().then((result) => {
      console.log('Database load result for topics:', result);
      loadTopics();
    }).catch((err) => {
      console.error('Database load error:', err);
      loadTopics();
    });

    const unsubscribe = addDataChangeListener(() => {
      loadTopics();
    });

    return () => unsubscribe();
  }, [subjectSlug, qType]);

  const handleTopicPress = (topic: Topic) => {
    router.push(`/subject/${subjectSlug}/past-questions/${topic.id}` as any);
  };

  const totalQuestions = topics.reduce((acc, topic) => acc + topic.questionsCount, 0);

  const filteredTopics = topics.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedTopics = [...filteredTopics].sort((a, b) => {
    if (activeFilter === 'popular') {
      return b.questionsCount - a.questionsCount;
    }
    return 0;
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={typeTheme.gradient} style={styles.loadingGradient}>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingIconContainer}>
              <ActivityIndicator size="large" color="#FFFFFF" />
            </View>
            <Text style={styles.loadingText}>Loading {typeTheme.title}...</Text>
            <Text style={styles.loadingSubtext}>Preparing your study materials</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} bounces={true}>
        <LinearGradient colors={typeTheme.gradient} style={styles.heroGradient}>
          <View style={styles.navBar}>
            <TouchableOpacity style={styles.navButton} onPress={() => router.back()} activeOpacity={0.7}>
              <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.navTitle}>{typeTheme.title}</Text>
            <View style={styles.navButtonPlaceholder} />
          </View>

          <Animated.View style={[styles.heroContent, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
            <View style={styles.heroIconWrapper}>
              <View style={styles.heroIcon}>
                {typeTheme.icon}
              </View>
            </View>

            <Text style={styles.heroTitle}>{typeTheme.title}</Text>
            <Text style={styles.heroSubtitle}>{subjectName}</Text>

            <View style={styles.statsContainer}>
              <View style={styles.statCard}>
                <View style={[styles.statIconBg, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <Layers size={18} color="#FFFFFF" />
                </View>
                <Text style={styles.statValue}>{topics.length}</Text>
                <Text style={styles.statLabel}>Topics</Text>
              </View>

              <View style={[styles.statCard, styles.statCardMiddle]}>
                <View style={[styles.statIconBg, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <FileText size={18} color="#FFFFFF" />
                </View>
                <Text style={styles.statValue}>{totalQuestions}</Text>
                <Text style={styles.statLabel}>Questions</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIconBg, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <Clock size={18} color="#FFFFFF" />
                </View>
                <Text style={styles.statValue}>6</Text>
                <Text style={styles.statLabel}>Years</Text>
              </View>
            </View>
          </Animated.View>
        </LinearGradient>

        <View style={styles.contentArea}>
          <View style={styles.tipCard}>
            <LinearGradient colors={['#F8FAFC', '#FFFFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tipCardGradient}>
              <View style={[styles.tipIconContainer, { backgroundColor: typeTheme.gradient[0] }]}>
                <Lightbulb size={18} color="#FFFFFF" />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Study Tip</Text>
                <Text style={styles.tipText}>{typeTheme.description}. Select a topic to view questions and solutions.</Text>
              </View>
            </LinearGradient>
          </View>

          <View style={styles.searchContainer}>
            <View style={styles.searchInputWrapper}>
              <Search size={20} color="#9CA3AF" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search topics..."
                placeholderTextColor="#9CA3AF"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>

          <View style={styles.filterContainer}>
            <TouchableOpacity
              style={[styles.filterTab, activeFilter === 'all' && { backgroundColor: typeTheme.gradient[0] }]}
              onPress={() => setActiveFilter('all')}
            >
              <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>All Topics</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.filterTab, activeFilter === 'popular' && { backgroundColor: typeTheme.gradient[0] }]}
              onPress={() => setActiveFilter('popular')}
            >
              <TrendingUp size={14} color={activeFilter === 'popular' ? '#FFFFFF' : '#6B7280'} />
              <Text style={[styles.filterText, activeFilter === 'popular' && styles.filterTextActive]}>Popular</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Topics</Text>
            <View style={[styles.sectionBadge, { backgroundColor: typeTheme.gradient[0] + '20' }]}>
              <Text style={[styles.sectionBadgeText, { color: typeTheme.gradient[0] }]}>{sortedTopics.length}</Text>
            </View>
          </View>

          {sortedTopics.length > 0 ? (
            <View style={styles.topicsList}>
              {sortedTopics.map((topic, index) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  theme={theme}
                  onPress={() => handleTopicPress(topic)}
                  index={index}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIcon, { backgroundColor: typeTheme.gradient[0] + '15' }]}>
                <BookOpen size={32} color={typeTheme.gradient[0]} />
              </View>
              <Text style={styles.emptyTitle}>No Topics Found</Text>
              <Text style={styles.emptyText}>
                {searchQuery ? 'Try adjusting your search query' : 'Questions will appear here once added by admin'}
              </Text>
            </View>
          )}

          <View style={styles.footer}>
            <View style={styles.footerDivider} />
            <View style={styles.footerContent}>
              <CheckCircle size={16} color="#9CA3AF" />
              <Text style={styles.footerText}>Official WAEC Past Questions (2018-2023)</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  scrollView: { flex: 1 },
  loadingGradient: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingIconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  loadingText: { fontSize: 20, fontWeight: '700', color: '#FFFFFF', marginBottom: 8 },
  loadingSubtext: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  heroGradient: { paddingTop: 8, paddingBottom: 32 },
  navBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12 },
  navButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  navButtonPlaceholder: { width: 44, height: 44 },
  navTitle: { fontSize: 17, fontWeight: '600', color: '#FFFFFF' },
  heroContent: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 8 },
  heroIconWrapper: { marginBottom: 16 },
  heroIcon: { width: 72, height: 72, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', textAlign: 'center', marginBottom: 6, letterSpacing: -0.5 },
  heroSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.9)', marginBottom: 24, fontWeight: '500' },
  statsContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, padding: 4 },
  statCard: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24 },
  statCardMiddle: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  statIconBg: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2, fontWeight: '500' },
  contentArea: { backgroundColor: '#F8FAFC', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -24, paddingTop: 24, paddingHorizontal: 20, minHeight: 400 },
  tipCard: { marginBottom: 20, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  tipCardGradient: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  tipIconContainer: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  tipContent: { flex: 1 },
  tipTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  tipText: { fontSize: 13, color: '#6B7280', lineHeight: 18 },
  searchContainer: { marginBottom: 16 },
  searchInputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2, borderWidth: 1, borderColor: '#F1F5F9' },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, color: '#1F2937' },
  filterContainer: { flexDirection: 'row', marginBottom: 20, gap: 10 },
  filterTab: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, backgroundColor: '#FFFFFF', gap: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  filterText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  filterTextActive: { color: '#FFFFFF' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  sectionBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  sectionBadgeText: { fontSize: 14, fontWeight: '700' },
  topicsList: { marginBottom: 20 },
  topicCardWrapper: { marginBottom: 14 },
  topicCard: { flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  topicAccentBar: { width: 4 },
  topicCardContent: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 16 },
  topicIconContainer: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  topicIconText: { fontSize: 24, fontWeight: '700' },
  topicInfo: { flex: 1 },
  topicTitle: { fontSize: 16, fontWeight: '700', color: '#1F2937', marginBottom: 6 },
  topicMetaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  topicMetaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  topicMetaText: { fontSize: 13, color: '#6B7280', fontWeight: '500' },
  topicMetaDivider: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#D1D5DB', marginHorizontal: 10 },
  difficultyBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, gap: 5 },
  difficultyDot: { width: 6, height: 6, borderRadius: 3 },
  difficultyText: { fontSize: 11, fontWeight: '600' },
  topicArrowContainer: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  emptyState: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#1F2937', marginBottom: 8 },
  emptyText: { fontSize: 14, color: '#6B7280', textAlign: 'center', paddingHorizontal: 32 },
  footer: { paddingVertical: 32, alignItems: 'center' },
  footerDivider: { width: 60, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB', marginBottom: 16 },
  footerContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerText: { fontSize: 13, color: '#9CA3AF', fontWeight: '500' },
});
