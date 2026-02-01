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
  StatusBar,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  ChevronRight,
  BookOpen,
  Lightbulb,
  FileText,
  Layers,
  Settings,
  GraduationCap,
  Trophy,
  Clock,
  Star,
  CheckCircle,
  List,
  PenTool,
  FlaskConical,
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

// Subject names
const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
};

// Question Type Card Component
interface QuestionTypeCardProps {
  type: QuestionType;
  title: string;
  description: string;
  questionsCount: number;
  topicsCount: number;
  icon: React.ReactNode;
  gradient: [string, string];
  onPress: () => void;
  index: number;
}

const QuestionTypeCard = ({ type, title, description, questionsCount, topicsCount, icon, gradient, onPress, index }: QuestionTypeCardProps) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        delay: index * 150,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        delay: index * 150,
        useNativeDriver: true,
        tension: 40,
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

  return (
    <Animated.View
      style={[
        styles.typeCardWrapper,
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
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.typeCard}
        >
          <View style={styles.typeCardHeader}>
            <View style={styles.typeIconContainer}>
              {icon}
            </View>
            <View style={styles.typeArrowContainer}>
              <ChevronRight size={24} color="rgba(255,255,255,0.9)" strokeWidth={2.5} />
            </View>
          </View>

          <View style={styles.typeCardBody}>
            <Text style={styles.typeTitle}>{title}</Text>
            <Text style={styles.typeDescription}>{description}</Text>
          </View>

          <View style={styles.typeCardFooter}>
            <View style={styles.typeStatItem}>
              <FileText size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.typeStatText}>{questionsCount} Questions</Text>
            </View>
            <View style={styles.typeStatDivider} />
            <View style={styles.typeStatItem}>
              <Layers size={14} color="rgba(255,255,255,0.8)" />
              <Text style={styles.typeStatText}>{topicsCount} Topics</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function PastQuestionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [topics, setTopics] = useState<Topic[]>([]);
  const headerAnim = useRef(new Animated.Value(0)).current;

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['elective-mathematics'];
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  // Check if subject has practicals (elective science subjects)
  const hasPracticals = ['elective-physics', 'elective-chemistry', 'elective-biology'].includes(subjectSlug);

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    const loadTopics = () => {
      console.log('Loading topics for subject:', subjectSlug);
      const loadedTopics = getTopicsForSubject(subjectSlug);
      console.log('Topics found:', loadedTopics.length, loadedTopics);
      setTopics(loadedTopics);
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
  }, [subjectSlug]);

  const handleTypePress = (questionType: QuestionType) => {
    router.push(`/subject/${subjectSlug}/past-questions/type/${questionType}` as any);
  };

  const totalQuestions = topics.reduce((acc, topic) => acc + topic.questionsCount, 0);

  // Get counts for each section
  const objectiveTopics = topics.filter(t => t.questionType === 'objective');
  const essayTopics = topics.filter(t => t.questionType === 'essay');
  const practicalTopics = topics.filter(t => t.questionType === 'practical');

  const objectiveQuestionsCount = objectiveTopics.reduce((acc, t) => acc + t.questionsCount, 0);
  const essayQuestionsCount = essayTopics.reduce((acc, t) => acc + t.questionsCount, 0);
  const practicalQuestionsCount = practicalTopics.reduce((acc, t) => acc + t.questionsCount, 0);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={theme.gradient} style={styles.loadingGradient}>
          <View style={styles.loadingContainer}>
            <View style={styles.loadingIconContainer}>
              <ActivityIndicator size="large" color="#FFFFFF" />
            </View>
            <Text style={styles.loadingText}>Loading Past Questions...</Text>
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
        <LinearGradient colors={theme.gradient} style={styles.heroGradient}>
          <View style={styles.navBar}>
            <TouchableOpacity style={styles.navButton} onPress={() => router.back()} activeOpacity={0.7}>
              <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.navTitle}>Past Questions</Text>
            <TouchableOpacity style={styles.navButton} onPress={() => router.push('/admin/subjects-management' as any)} activeOpacity={0.7}>
              <Settings size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <Animated.View style={[styles.heroContent, { opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }] }]}>
            <View style={styles.heroIconWrapper}>
              <View style={styles.heroIcon}>
                <GraduationCap size={32} color={theme.primary} strokeWidth={1.5} />
              </View>
              <View style={[styles.heroIconBadge, { backgroundColor: theme.accent }]}>
                <Star size={12} color="#FFFFFF" fill="#FFFFFF" />
              </View>
            </View>

            <Text style={styles.heroTitle}>{subjectName}</Text>
            <Text style={styles.heroSubtitle}>WASSCE Past Questions & Solutions</Text>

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
                  <Trophy size={18} color="#FFFFFF" />
                </View>
                <Text style={styles.statValue}>6</Text>
                <Text style={styles.statLabel}>Years</Text>
              </View>
            </View>
          </Animated.View>
        </LinearGradient>

        <View style={styles.contentArea}>
          <View style={styles.tipCard}>
            <LinearGradient colors={[theme.light, '#FFFFFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tipCardGradient}>
              <View style={[styles.tipIconContainer, { backgroundColor: theme.primary }]}>
                <Lightbulb size={18} color="#FFFFFF" />
              </View>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Choose a Question Type</Text>
                <Text style={styles.tipText}>Select from objective, essay, or practical questions to start practicing.</Text>
              </View>
            </LinearGradient>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Question Types</Text>
            <View style={[styles.sectionBadge, { backgroundColor: theme.light }]}>
              <Text style={[styles.sectionBadgeText, { color: theme.primary }]}>{hasPracticals ? 3 : 2}</Text>
            </View>
          </View>

          <View style={styles.typeCardsContainer}>
            {/* Objective Questions Card */}
            <QuestionTypeCard
              type="objective"
              title="Objective Questions"
              description="Multiple choice questions to test your understanding. Quick to complete and great for revision."
              questionsCount={objectiveQuestionsCount}
              topicsCount={objectiveTopics.length}
              icon={<List size={28} color="#FFFFFF" strokeWidth={2} />}
              gradient={['#3B82F6', '#1D4ED8']}
              onPress={() => handleTypePress('objective')}
              index={0}
            />

            {/* Essay Questions Card */}
            <QuestionTypeCard
              type="essay"
              title="Essay Questions"
              description="Structured and free-response questions. Practice writing detailed solutions step by step."
              questionsCount={essayQuestionsCount}
              topicsCount={essayTopics.length}
              icon={<PenTool size={28} color="#FFFFFF" strokeWidth={2} />}
              gradient={['#8B5CF6', '#6D28D9']}
              onPress={() => handleTypePress('essay')}
              index={1}
            />

            {/* Practical Questions Card - Only for science subjects */}
            {hasPracticals && (
              <QuestionTypeCard
                type="practical"
                title="Practical Questions"
                description="Laboratory and experiment-based questions. Learn practical skills and scientific methods."
                questionsCount={practicalQuestionsCount}
                topicsCount={practicalTopics.length}
                icon={<FlaskConical size={28} color="#FFFFFF" strokeWidth={2} />}
                gradient={['#10B981', '#059669']}
                onPress={() => handleTypePress('practical')}
                index={2}
              />
            )}
          </View>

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
  navTitle: { fontSize: 17, fontWeight: '600', color: '#FFFFFF' },
  heroContent: { alignItems: 'center', paddingHorizontal: 24, paddingTop: 8 },
  heroIconWrapper: { position: 'relative', marginBottom: 16 },
  heroIcon: { width: 72, height: 72, borderRadius: 24, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8 },
  heroIconBadge: { position: 'absolute', top: -4, right: -4, width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFFFFF' },
  heroTitle: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', textAlign: 'center', marginBottom: 6, letterSpacing: -0.5 },
  heroSubtitle: { fontSize: 15, color: 'rgba(255,255,255,0.9)', marginBottom: 24, fontWeight: '500' },
  statsContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20, padding: 4 },
  statCard: { alignItems: 'center', paddingVertical: 16, paddingHorizontal: 24 },
  statCardMiddle: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  statIconBg: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  statValue: { fontSize: 24, fontWeight: '800', color: '#FFFFFF' },
  statLabel: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2, fontWeight: '500' },
  contentArea: { backgroundColor: '#F8FAFC', borderTopLeftRadius: 32, borderTopRightRadius: 32, marginTop: -24, paddingTop: 24, paddingHorizontal: 20, minHeight: 400 },
  tipCard: { marginBottom: 24, borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4 },
  tipCardGradient: { flexDirection: 'row', padding: 16, alignItems: 'center' },
  tipIconContainer: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  tipContent: { flex: 1 },
  tipTitle: { fontSize: 15, fontWeight: '700', color: '#1F2937', marginBottom: 4 },
  tipText: { fontSize: 13, color: '#6B7280', lineHeight: 18 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: '#1F2937' },
  sectionBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  sectionBadgeText: { fontSize: 14, fontWeight: '700' },
  typeCardsContainer: { gap: 16, marginBottom: 24 },
  typeCardWrapper: { marginBottom: 4 },
  typeCard: { borderRadius: 24, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8 },
  typeCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  typeIconContainer: { width: 56, height: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  typeArrowContainer: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  typeCardBody: { marginBottom: 16 },
  typeTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', marginBottom: 8 },
  typeDescription: { fontSize: 14, color: 'rgba(255,255,255,0.85)', lineHeight: 20 },
  typeCardFooter: { flexDirection: 'row', alignItems: 'center', paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)' },
  typeStatItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  typeStatText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.9)' },
  typeStatDivider: { width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.4)', marginHorizontal: 12 },
  footer: { paddingVertical: 32, alignItems: 'center' },
  footerDivider: { width: 60, height: 4, borderRadius: 2, backgroundColor: '#E5E7EB', marginBottom: 16 },
  footerContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerText: { fontSize: 13, color: '#9CA3AF', fontWeight: '500' },
});
