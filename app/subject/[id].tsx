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
  BookOpen,
  GraduationCap,
  Target,
  Lightbulb,
  BookMarked,
  ClipboardList,
  AlertTriangle,
  ChevronRight,
  Play,
  Award,
  Clock,
  TrendingUp,
  Star,
  Zap,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { subjectsService } from '@/lib/supabase';

const { width, height } = Dimensions.get('window');

// Premium Color Palette
const COLORS = {
  primary: '#22592d',
  primaryLight: '#34D399',
  primaryDark: '#047857',
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  gold: '#F59E0B',
  white: '#FFFFFF',
  surface: '#F8FAFC',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
};

// Vibrant icon colors for sections
const SECTION_COLORS = {
  syllabus: { bg: '#3B82F6', light: '#60A5FA', gradient: ['#3B82F6', '#60A5FA'] },
  pastQuestions: { bg: '#8B5CF6', light: '#A78BFA', gradient: ['#8B5CF6', '#A78BFA'] },
  difficultConcepts: { bg: '#F43F5E', light: '#FB7185', gradient: ['#F43F5E', '#FB7185'] },
};

interface SubjectBasic {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  color: string;
  background_color: string;
  icon_name: string;
  difficulty: string;
}

// Subject color mapping for fallback
const subjectColors: Record<string, { color: string; backgroundColor: string }> = {
  'elective-mathematics': { color: '#22592d', backgroundColor: '#E8F5E9' },
  'integrated-science': { color: '#38A169', backgroundColor: '#E8F5E9' },
  'core-mathematics': { color: '#D4A012', backgroundColor: '#FEF3C7' },
  'elective-biology': { color: '#32D74B', backgroundColor: '#E8F5E9' },
  'elective-chemistry': { color: '#AF52DE', backgroundColor: '#F3E5F5' },
  'elective-physics': { color: '#C53030', backgroundColor: '#FEE2E2' },
};

// Subject names for fallback
const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
};

interface SectionBubbleProps {
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  gradientColors: [string, string];
  onPress: () => void;
  index: number;
  size: 'large' | 'medium';
}

const SectionBubble = ({
  title,
  subtitle,
  icon: Icon,
  gradientColors,
  onPress,
  index,
  size,
}: SectionBubbleProps) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  const bubbleSize = size === 'large' ? 140 : 110;
  const iconSize = size === 'large' ? 44 : 32;

  useEffect(() => {
    // Entrance animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      delay: 150 + index * 100,
      useNativeDriver: true,
    }).start();

    // Subtle floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 2000 + index * 200,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000 + index * 200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.92,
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

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  return (
    <Animated.View
      style={[
        styles.bubbleWrapper,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }, { translateY }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={styles.bubbleTouchable}
      >
        {/* Glow effect */}
        <View style={[styles.bubbleGlow, { backgroundColor: gradientColors[0] + '20' }]} />

        {/* Main bubble */}
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, { width: bubbleSize, height: bubbleSize }]}
        >
          {/* Inner highlight */}
          <View style={styles.bubbleHighlight} />
          <Icon size={iconSize} color="#FFFFFF" strokeWidth={1.8} />
        </LinearGradient>

        {/* Label */}
        <Text style={[styles.bubbleTitle, size === 'medium' && styles.bubbleTitleSmall]}>
          {title}
        </Text>
        <Text style={styles.bubbleSubtitle}>{subtitle}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function SubjectDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [subject, setSubject] = useState<SubjectBasic | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Animation refs
  const headerAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(0)).current;

  const subjectSlug = id as string;
  const colors = subjectColors[subjectSlug] || { color: '#22592d', backgroundColor: '#E8F5E9' };

  useEffect(() => {
    // Immediately set fallback data for instant display
    const fallbackName = subjectNames[subjectSlug];
    if (fallbackName) {
      setSubject({
        id: subjectSlug,
        slug: subjectSlug,
        name: fallbackName,
        short_name: fallbackName.split(' ').map(w => w[0]).join(''),
        description: `Explore ${fallbackName} with comprehensive resources and study materials.`,
        color: colors.color,
        background_color: colors.backgroundColor,
        icon_name: 'BookOpen',
        difficulty: 'Core',
      });
    }

    // Start animations
    Animated.sequence([
      Animated.spring(headerAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(contentAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Fetch from database in background
    fetchSubjectBasicInfo();
  }, [id]);

  const fetchSubjectBasicInfo = async () => {
    try {
      const data = await subjectsService.getSubjectBySlug(subjectSlug);
      if (data) {
        setSubject(data);
      }
    } catch (err) {
      console.log('Using fallback subject data');
    }
  };

  const handleSectionPress = (section: string) => {
    router.push(`/subject/${subjectSlug}/${section}` as any);
  };

  const subjectColor = subject?.color || colors.color;
  const isCore = subject?.difficulty === 'Core';

  const sections = [
    {
      id: 'syllabus',
      title: 'Syllabus',
      subtitle: '12+ Topics',
      icon: BookMarked,
      gradientColors: ['#059669', '#34D399'] as [string, string],
      size: 'large' as const,
    },
    {
      id: 'past-questions',
      title: 'Past Questions',
      subtitle: '500+ Questions',
      icon: ClipboardList,
      gradientColors: ['#0D9488', '#5EEAD4'] as [string, string],
      size: 'medium' as const,
    },
    {
      id: 'difficult-concepts',
      title: 'Concepts',
      subtitle: '20+ Guides',
      icon: Zap,
      gradientColors: ['#D97706', '#FBBF24'] as [string, string],
      size: 'medium' as const,
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={[COLORS.slate, COLORS.slateMid]}
          style={styles.loadingGradient}
        >
          <View style={styles.loadingContent}>
            <View style={styles.loadingIconBg}>
              <ActivityIndicator size="large" color={COLORS.white} />
            </View>
            <Text style={styles.loadingText}>Loading Subject...</Text>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  if (error || !subject) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient
          colors={[COLORS.slate, COLORS.slateMid]}
          style={styles.errorGradient}
        >
          <TouchableOpacity style={styles.backButtonError} onPress={() => router.back()}>
            <ArrowLeft size={24} color={COLORS.white} strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.errorContent}>
            <View style={styles.errorIconBg}>
              <BookOpen size={40} color="#F43F5E" />
            </View>
            <Text style={styles.errorTitle}>Subject Not Found</Text>
            <Text style={styles.errorText}>{error || 'Unable to load subject details'}</Text>
            <TouchableOpacity style={styles.errorButton} onPress={() => router.back()}>
              <Text style={styles.errorButtonText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        {/* Premium Header */}
        <LinearGradient
          colors={[COLORS.slate, COLORS.slateMid, COLORS.slateLight]}
          style={styles.headerGradient}
        >
          {/* Decorative patterns */}
          <View style={styles.headerPatterns}>
            <View style={styles.headerCircle1} />
            <View style={styles.headerCircle2} />
            <View style={styles.headerCircle3} />
          </View>

          {/* Nav Bar */}
          <Animated.View
            style={[
              styles.headerNav,
              {
                opacity: headerAnim,
                transform: [{
                  translateY: headerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-20, 0],
                  }),
                }],
              },
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={22} color={COLORS.white} strokeWidth={2} />
            </TouchableOpacity>
            <View style={styles.navRight}>
              <View style={[styles.difficultyBadge, { backgroundColor: isCore ? '#059669' : COLORS.gold }]}>
                <Text style={styles.difficultyText}>{subject.difficulty}</Text>
              </View>
            </View>
          </Animated.View>

          {/* Hero Content */}
          <Animated.View
            style={[
              styles.heroContent,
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
            {/* Subject Icon */}
            <View style={styles.heroIconContainer}>
              <LinearGradient
                colors={isCore ? ['#059669', '#10B981'] : [COLORS.gold, '#FBBF24']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroIconGradient}
              >
                <GraduationCap size={36} color={COLORS.white} strokeWidth={1.8} />
              </LinearGradient>
            </View>

            {/* Subject Name */}
            <Text style={styles.heroTitle}>{subject.name}</Text>
            <Text style={styles.heroDescription}>{subject.description}</Text>

            {/* Quick Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <View style={styles.statIconBg}>
                  <BookOpen size={16} color={COLORS.white} />
                </View>
                <View>
                  <Text style={styles.statValue}>3</Text>
                  <Text style={styles.statLabel}>Sections</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={styles.statIconBg}>
                  <Clock size={16} color={COLORS.white} />
                </View>
                <View>
                  <Text style={styles.statValue}>50+</Text>
                  <Text style={styles.statLabel}>Hours</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={styles.statIconBg}>
                  <TrendingUp size={16} color={COLORS.white} />
                </View>
                <View>
                  <Text style={styles.statValue}>A+</Text>
                  <Text style={styles.statLabel}>Target</Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </LinearGradient>

        {/* Content Area */}
        <View style={styles.contentArea}>
          {/* Hub Title */}
          <View style={styles.hubHeader}>
            <Text style={styles.hubTitle}>Start Learning</Text>
            <Text style={styles.hubSubtitle}>Tap a section to explore</Text>
          </View>

          {/* Section Bubbles - Creative Hub Layout */}
          <View style={styles.hubContainer}>
            {/* Main large bubble */}
            <View style={styles.hubCenter}>
              <SectionBubble
                title={sections[0].title}
                subtitle={sections[0].subtitle}
                icon={sections[0].icon}
                gradientColors={sections[0].gradientColors}
                onPress={() => handleSectionPress(sections[0].id)}
                index={0}
                size="large"
              />
            </View>

            {/* Two smaller bubbles */}
            <View style={styles.hubSides}>
              <SectionBubble
                title={sections[1].title}
                subtitle={sections[1].subtitle}
                icon={sections[1].icon}
                gradientColors={sections[1].gradientColors}
                onPress={() => handleSectionPress(sections[1].id)}
                index={1}
                size="medium"
              />
              <SectionBubble
                title={sections[2].title}
                subtitle={sections[2].subtitle}
                icon={sections[2].icon}
                gradientColors={sections[2].gradientColors}
                onPress={() => handleSectionPress(sections[2].id)}
                index={2}
                size="medium"
              />
            </View>
          </View>

          {/* Floating decoration */}
          <View style={styles.decorativeRow}>
            <View style={[styles.decorDot, { backgroundColor: '#059669' }]} />
            <View style={[styles.decorLine, { backgroundColor: '#E2E8F0' }]} />
            <View style={[styles.decorDot, { backgroundColor: '#0D9488' }]} />
            <View style={[styles.decorLine, { backgroundColor: '#E2E8F0' }]} />
            <View style={[styles.decorDot, { backgroundColor: '#D97706' }]} />
          </View>

          {/* Bottom Spacing */}
          <View style={styles.bottomSpacing} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollView: {
    flex: 1,
  },

  // Header Styles
  headerGradient: {
    paddingTop: 12,
    paddingBottom: 40,
  },
  headerPatterns: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  headerCircle1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.05)',
    top: -80,
    right: -60,
  },
  headerCircle2: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.03)',
    top: 100,
    left: -50,
  },
  headerCircle3: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: 40,
    right: 40,
  },
  headerNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  difficultyBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  difficultyText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  heroContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  heroIconContainer: {
    marginBottom: 20,
  },
  heroIconGradient: {
    width: 80,
    height: 80,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  heroDescription: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statItem: {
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
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.15)',
    marginHorizontal: 20,
  },

  // Content Area
  contentArea: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -28,
    paddingTop: 24,
  },

  // Hub Layout
  hubHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  hubTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  hubSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  hubContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  hubCenter: {
    marginBottom: 24,
  },
  hubSides: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 32,
  },

  // Bubble Styles
  bubbleWrapper: {
    alignItems: 'center',
  },
  bubbleTouchable: {
    alignItems: 'center',
  },
  bubbleGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    top: -20,
  },
  bubble: {
    borderRadius: 9999,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },
  bubbleHighlight: {
    position: 'absolute',
    top: 8,
    left: 12,
    right: 12,
    height: '35%',
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 9999,
  },
  bubbleTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 14,
    textAlign: 'center',
  },
  bubbleTitleSmall: {
    fontSize: 15,
    marginTop: 10,
  },
  bubbleSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },

  // Decorative Elements
  decorativeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
    gap: 8,
  },
  decorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  decorLine: {
    width: 40,
    height: 2,
    borderRadius: 1,
  },

  bottomSpacing: {
    height: 40,
  },

  // Loading State
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContent: {
    alignItems: 'center',
  },
  loadingIconBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.white,
  },

  // Error State
  errorGradient: {
    flex: 1,
    paddingTop: 20,
  },
  backButtonError: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 20,
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorIconBg: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: 'rgba(244,63,94,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginBottom: 28,
    lineHeight: 22,
  },
  errorButton: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 14,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.slate,
  },
});
