import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Animated,
  Dimensions,
  RefreshControl,
  Platform,
  StatusBar,
} from 'react-native';
import { router } from 'expo-router';
import {
  Calculator, Atom, FlaskConical, Microscope, Dna, Zap,
  BookOpen, ChevronRight, GraduationCap, Target,
  Clock, TrendingUp, Award, ArrowRight, Star,
  Layers, Play, BookMarked, Brain, Flame
} from 'lucide-react-native';
import { analyticsService } from '@/lib/analytics';
import { subjectsService, Subject as DBSubject } from '@/lib/supabase';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

// Premium Color Palette - Unified & Elegant
const COLORS = {
  // Primary - Emerald Green (Core subjects)
  primary: '#059669',
  primaryLight: '#10B981',
  primaryDark: '#047857',
  primaryDeep: '#065F46',

  // Secondary - Sophisticated Slate (Elective subjects)
  secondary: '#334155',
  secondaryLight: '#475569',
  secondaryDark: '#1E293B',
  secondaryDeep: '#0F172A',

  // Accent
  gold: '#F59E0B',
  goldLight: '#FCD34D',

  // Neutrals
  white: '#FFFFFF',
  background: '#F8FAFC',
  card: '#FFFFFF',
  surface: '#F1F5F9',

  // Text
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textLight: '#CBD5E1',

  // Borders
  border: '#E2E8F0',
  borderLight: '#F1F5F9',

  // Shadows
  shadow: '#0F172A',
};

// Unified card theme with colorful accents
const CARD_THEME = {
  gradient: ['#1E293B', '#334155'] as [string, string],
  shadow: '#1E293B',
};

// Badge colors
const BADGE_COLORS = {
  core: {
    bg: '#059669',
    text: '#FFFFFF',
  },
  elective: {
    bg: '#F59E0B',
    text: '#FFFFFF',
  },
};

// Vibrant icon colors for visual variety
const ICON_COLORS = [
  { bg: '#3B82F6', light: '#60A5FA' },  // Blue
  { bg: '#10B981', light: '#34D399' },  // Emerald
  { bg: '#8B5CF6', light: '#A78BFA' },  // Purple
  { bg: '#F43F5E', light: '#FB7185' },  // Rose
  { bg: '#06B6D4', light: '#22D3EE' },  // Cyan
  { bg: '#F97316', light: '#FB923C' },  // Orange
  { bg: '#EC4899', light: '#F472B6' },  // Pink
  { bg: '#14B8A6', light: '#2DD4BF' },  // Teal
];

interface Subject {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  icon: React.ComponentType<any>;
  color: string;
  backgroundColor: string;
  description: string;
  difficulty: 'Core' | 'Elective';
}

const iconMap: { [key: string]: React.ComponentType<any> } = {
  'Calculator': Calculator,
  'Atom': Atom,
  'FlaskConical': FlaskConical,
  'Microscope': Microscope,
  'Dna': Dna,
  'Zap': Zap,
};

let subjectsCache: Subject[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000;

export default function SubjectsTab() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'core' | 'elective'>('all');

  // Animation values
  const headerAnim = useRef(new Animated.Value(0)).current;
  const cardsAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    analyticsService.trackScreenActivity('Subjects', 'study_session', 0);
    fetchSubjects();

    // Entrance animations
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.parallel([
        Animated.spring(headerAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.spring(cardsAnim, {
          toValue: 1,
          friction: 8,
          tension: 35,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const now = Date.now();
      if (subjectsCache && (now - cacheTimestamp) < CACHE_DURATION && !refreshing) {
        setSubjects(subjectsCache);
        setError(null);
        setLoading(false);
        return;
      }

      const data = await subjectsService.getAllSubjects();
      const mappedSubjects: Subject[] = data.map((subject: DBSubject) => ({
        id: subject.slug,
        slug: subject.slug,
        name: subject.name,
        shortName: subject.short_name,
        icon: iconMap[subject.icon_name] || Calculator,
        color: subject.color,
        backgroundColor: subject.background_color,
        description: subject.description,
        difficulty: (subject.difficulty || 'Core') as 'Core' | 'Elective',
      }));

      subjectsCache = mappedSubjects;
      cacheTimestamp = now;
      setSubjects(mappedSubjects);
      setError(null);
    } catch (err) {
      console.error('Error fetching subjects:', err);
      setError('Failed to load subjects. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchSubjects();
  }, []);

  const handleSubjectPress = (subject: Subject) => {
    analyticsService.trackScreenActivity('Subjects', 'study_session', 0, { action: 'view_subject', subject: subject.name });
    router.push(`/subject/${subject.slug}` as any);
  };

  const oldCurriculumSlugs = useMemo(
    () => ['core-mathematics', 'integrated-science', 'elective-physics', 'elective-biology', 'elective-chemistry', 'elective-mathematics'],
    []
  );

  const { oldCurriculumSubjects, newCurriculumSubjects, coreSubjects, electiveSubjects, filteredSubjects } = useMemo(() => {
    const core = subjects.filter(s => s.difficulty === 'Core');
    const elective = subjects.filter(s => s.difficulty === 'Elective');

    let filtered = subjects;
    if (activeFilter === 'core') filtered = core;
    if (activeFilter === 'elective') filtered = elective;

    return {
      oldCurriculumSubjects: subjects.filter(s => oldCurriculumSlugs.includes(s.slug)),
      newCurriculumSubjects: subjects.filter(s => !oldCurriculumSlugs.includes(s.slug)),
      coreSubjects: core,
      electiveSubjects: elective,
      filteredSubjects: filtered,
    };
  }, [subjects, oldCurriculumSlugs, activeFilter]);

  // Premium Subject Card Component - Unified Design with Colorful Icons
  const SubjectCard = ({ subject, index }: { subject: Subject; index: number }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const isCore = subject.difficulty === 'Core';
    const iconColor = ICON_COLORS[index % ICON_COLORS.length];
    const badgeColor = isCore ? BADGE_COLORS.core : BADGE_COLORS.elective;

    const handlePressIn = () => {
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        friction: 8,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }).start();
    };

    const cardDelay = index * 60;

    return (
      <Animated.View
        style={[
          styles.cardWrapper,
          {
            opacity: cardsAnim,
            transform: [
              { scale: scaleAnim },
              {
                translateY: cardsAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40 + cardDelay / 10, 0],
                }),
              },
            ],
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={() => handleSubjectPress(subject)}
        >
          <View style={[
            styles.cardContainer,
            { shadowColor: CARD_THEME.shadow }
          ]}>
            {/* Gradient Background */}
            <LinearGradient
              colors={CARD_THEME.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardGradient}
            >
              {/* Subtle Pattern Overlay */}
              <View style={styles.patternOverlay}>
                <View style={styles.patternCircle1} />
                <View style={styles.patternCircle2} />
              </View>

              {/* Content Container */}
              <View style={styles.cardInner}>
                {/* Header Row */}
                <View style={styles.cardHeader}>
                  {/* Colorful Icon */}
                  <View style={[styles.iconOuter, { backgroundColor: iconColor.bg + '30' }]}>
                    <LinearGradient
                      colors={[iconColor.bg, iconColor.light]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.iconGradient}
                    >
                      <subject.icon size={22} color="#FFFFFF" strokeWidth={2.5} />
                    </LinearGradient>
                  </View>
                  {/* Type Badge */}
                  <View style={[
                    styles.typeBadge,
                    { backgroundColor: badgeColor.bg }
                  ]}>
                    <Text style={[styles.typeBadgeText, { color: badgeColor.text }]}>
                      {subject.difficulty}
                    </Text>
                  </View>
                </View>

                {/* Subject Info */}
                <View style={styles.subjectContent}>
                  <Text style={styles.shortName}>{subject.shortName}</Text>
                  <Text style={styles.subjectName} numberOfLines={2}>
                    {subject.name}
                  </Text>
                  <Text style={styles.description} numberOfLines={2}>
                    {subject.description}
                  </Text>
                </View>

                {/* Footer */}
                <View style={styles.cardFooter}>
                  <View style={styles.featureRow}>
                    <View style={styles.featureChip}>
                      <Play size={12} color="rgba(255,255,255,0.85)" />
                      <Text style={styles.featureText}>Videos</Text>
                    </View>
                    <View style={styles.featureChip}>
                      <Brain size={12} color="rgba(255,255,255,0.85)" />
                      <Text style={styles.featureText}>Practice</Text>
                    </View>
                    <View style={styles.featureChip}>
                      <BookMarked size={12} color="rgba(255,255,255,0.85)" />
                      <Text style={styles.featureText}>Notes</Text>
                    </View>
                  </View>
                  <View style={[styles.arrowOuter, { backgroundColor: iconColor.bg + '30' }]}>
                    <View style={styles.arrowButton}>
                      <ArrowRight size={18} color={iconColor.bg} strokeWidth={2.5} />
                    </View>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  // Quick Stats Card
  const QuickStatsCard = () => (
    <Animated.View
      style={[
        styles.quickStatsContainer,
        {
          opacity: headerAnim,
          transform: [{
            translateY: headerAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [30, 0],
            }),
          }],
        },
      ]}
    >
      <LinearGradient
        colors={['#0F766E', '#059669', '#10B981']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.quickStatsGradient}
      >
        {/* Decorative patterns */}
        <View style={styles.patternDot1} />
        <View style={styles.patternDot2} />
        <View style={styles.patternDot3} />

        <View style={styles.quickStatsInner}>
          <View style={styles.statsTextSection}>
            <View style={styles.statsLabelRow}>
              <Flame size={16} color="#FCD34D" />
              <Text style={styles.statsLabel}>Your Learning Hub</Text>
            </View>
            <Text style={styles.statsTitle}>Master Your Subjects</Text>
            <Text style={styles.statsSubtitle}>
              {subjects.length} subjects available to explore
            </Text>
          </View>

          <View style={styles.statsNumbersRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{coreSubjects.length}</Text>
              <Text style={styles.statLabel2}>Core</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{electiveSubjects.length}</Text>
              <Text style={styles.statLabel2}>Elective</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{subjects.length}</Text>
              <Text style={styles.statLabel2}>Total</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  // Section Header Component
  const SectionHeader = ({
    icon: Icon,
    title,
    subtitle,
    count,
    color
  }: {
    icon: any;
    title: string;
    subtitle: string;
    count: number;
    color: string;
  }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderLeft}>
        <View style={[styles.sectionIconContainer, { backgroundColor: color + '15' }]}>
          <Icon size={20} color={color} strokeWidth={2} />
        </View>
        <View style={styles.sectionTextContainer}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={[styles.countPill, { backgroundColor: color + '12' }]}>
        <Text style={[styles.countText, { color }]}>{count}</Text>
      </View>
    </View>
  );

  // Category Tabs Component
  const CategoryTabs = () => (
    <View style={styles.categoryTabsContainer}>
      {[
        { key: 'all', label: 'All', count: subjects.length },
        { key: 'core', label: 'Core', count: coreSubjects.length },
        { key: 'elective', label: 'Elective', count: electiveSubjects.length },
      ].map((tab) => {
        const isActive = activeFilter === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.categoryTab,
              isActive && styles.categoryTabActive
            ]}
            onPress={() => setActiveFilter(tab.key as any)}
            activeOpacity={0.7}
          >
            <Text style={[
              styles.categoryTabText,
              isActive && styles.categoryTabTextActive
            ]}>
              {tab.label}
            </Text>
            <View style={[
              styles.categoryTabBadge,
              isActive && styles.categoryTabBadgeActive
            ]}>
              <Text style={[
                styles.categoryTabBadgeText,
                isActive && styles.categoryTabBadgeTextActive
              ]}>
                {tab.count}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  // Loading State
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.loadingWrapper}>
          <LinearGradient
            colors={['#059669', '#10B981']}
            style={styles.loadingIconBg}
          >
            <GraduationCap size={32} color="#FFFFFF" />
          </LinearGradient>
          <Text style={styles.loadingTitle}>Loading Subjects</Text>
          <Text style={styles.loadingSubtitle}>Preparing your learning journey...</Text>
          <View style={styles.loadingDotsContainer}>
            <ActivityIndicator size="small" color={COLORS.primary} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Error State
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />
        <View style={styles.errorWrapper}>
          <View style={styles.errorIconBg}>
            <BookOpen size={36} color="#F43F5E" />
          </View>
          <Text style={styles.errorTitle}>Oops, Something Went Wrong</Text>
          <Text style={styles.errorSubtitle}>{error}</Text>
          <TouchableOpacity onPress={fetchSubjects}>
            <LinearGradient
              colors={['#059669', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.retryButtonGradient}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {/* Header Section */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{
                translateY: headerAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-20, 0],
                }),
              }],
            },
          ]}
        >
          <View style={styles.headerTop}>
            <View style={styles.headerTitleSection}>
              <View style={styles.headerIconBg}>
                <GraduationCap size={22} color={COLORS.primary} strokeWidth={2} />
              </View>
              <View>
                <Text style={styles.headerTitle}>Subjects</Text>
                <Text style={styles.headerSubtitle}>Explore & Learn</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Quick Stats */}
        <QuickStatsCard />

        {/* Category Filter Tabs */}
        <CategoryTabs />

        {/* Filtered Content View */}
        {activeFilter !== 'all' ? (
          <View style={styles.section}>
            <View style={styles.cardsGrid}>
              {filteredSubjects.map((subject, index) => (
                <SubjectCard key={subject.id} subject={subject} index={index} />
              ))}
            </View>
            {filteredSubjects.length === 0 && (
              <View style={styles.emptyStateCard}>
                <LinearGradient
                  colors={['#F8FAFC', '#F1F5F9']}
                  style={styles.emptyGradient}
                >
                  <Text style={styles.emptyTitle}>No Subjects Found</Text>
                  <Text style={styles.emptyDescription}>
                    No {activeFilter} subjects available at the moment.
                  </Text>
                </LinearGradient>
              </View>
            )}
          </View>
        ) : (
          <>
            {/* Old Curriculum Section */}
            {oldCurriculumSubjects.length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  icon={Clock}
                  title="WASSCE Curriculum"
                  subtitle="Traditional examination subjects"
                  count={oldCurriculumSubjects.length}
                  color={COLORS.secondary}
                />
                <View style={styles.cardsGrid}>
                  {oldCurriculumSubjects.map((subject, index) => (
                    <SubjectCard key={subject.id} subject={subject} index={index} />
                  ))}
                </View>
              </View>
            )}

            {/* New Curriculum Section */}
            <View style={styles.section}>
              <SectionHeader
                icon={BookMarked}
                title="New Curriculum"
                subtitle="Updated SHS subjects"
                count={newCurriculumSubjects.length}
                color={COLORS.primary}
              />
              {newCurriculumSubjects.length > 0 ? (
                <View style={styles.cardsGrid}>
                  {newCurriculumSubjects.map((subject, index) => (
                    <SubjectCard
                      key={subject.id}
                      subject={subject}
                      index={index + oldCurriculumSubjects.length}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.emptyStateCard}>
                  <LinearGradient
                    colors={['#F0FDF4', '#DCFCE7']}
                    style={styles.emptyGradient}
                  >
                    <View style={styles.emptyIconCircle}>
                      <BookMarked size={28} color={COLORS.primary} />
                    </View>
                    <Text style={styles.emptyTitle}>Coming Soon</Text>
                    <Text style={styles.emptyDescription}>
                      New curriculum subjects will be added here as they become available
                    </Text>
                  </LinearGradient>
                </View>
              )}
            </View>
          </>
        )}

        {/* Bottom Padding */}
        <View style={styles.bottomPadding} />
      </Animated.ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },

  // Header Styles
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitleSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.primary + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },


  // Quick Stats Card
  quickStatsContainer: {
    marginHorizontal: 20,
    marginBottom: 28,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  quickStatsGradient: {
    padding: 24,
    position: 'relative',
    overflow: 'hidden',
  },
  patternDot1: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -50,
    right: -30,
  },
  patternDot2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -20,
    left: 40,
  },
  patternDot3: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    top: 40,
    right: 100,
  },
  quickStatsInner: {
    position: 'relative',
    zIndex: 1,
  },
  statsTextSection: {
    marginBottom: 20,
  },
  statsLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statsLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statsTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  statsSubtitle: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  statsNumbersRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 16,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel2: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 4,
  },

  // Category Tabs Styles
  categoryTabsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 10,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  categoryTabActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  categoryTabTextActive: {
    color: '#FFFFFF',
  },
  categoryTabBadge: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
  },
  categoryTabBadgeActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  categoryTabBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  categoryTabBadgeTextActive: {
    color: '#FFFFFF',
  },

  // Section Styles
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  sectionIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  sectionTextContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  countPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  countText: {
    fontSize: 15,
    fontWeight: '700',
  },

  // Cards Grid
  cardsGrid: {
    paddingHorizontal: 20,
  },
  cardWrapper: {
    marginBottom: 16,
  },
  cardContainer: {
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  cardGradient: {
    padding: 20,
    minHeight: 200,
    position: 'relative',
    overflow: 'hidden',
  },
  patternOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  patternCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -60,
    right: -40,
  },
  patternCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: -40,
    left: -30,
  },
  cardInner: {
    position: 'relative',
    zIndex: 1,
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  iconOuter: {
    padding: 4,
    borderRadius: 20,
  },
  iconGradient: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  subjectContent: {
    flex: 1,
    marginBottom: 16,
  },
  shortName: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  subjectName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: 8,
    lineHeight: 28,
  },
  description: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  featureRow: {
    flexDirection: 'row',
    gap: 6,
  },
  featureChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 5,
  },
  featureText: {
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  arrowOuter: {
    padding: 3,
    borderRadius: 14,
  },
  arrowButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Empty State
  emptyStateCard: {
    marginHorizontal: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },
  emptyGradient: {
    padding: 32,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },

  // Loading State
  loadingWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  loadingIconBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loadingTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  loadingSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 24,
  },
  loadingDotsContainer: {
    height: 30,
  },

  // Error State
  errorWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIconBg: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 28,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryButtonGradient: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  bottomPadding: {
    height: 40,
  },
});