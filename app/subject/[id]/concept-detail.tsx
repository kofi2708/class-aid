import React, { useState, useEffect, useCallback } from 'react';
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
  Linking,
  Animated,
  Platform,
  Image,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  Brain,
  Play,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Clock,
  Eye,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  Star,
  Zap,
  FileText,
  Target,
  Layers,
  ExternalLink,
  Film,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  difficultConceptsService, 
  DifficultConcept,
  ConceptExplanation,
  ConceptVideo,
  ConceptKeyPoint,
} from '@/lib/supabase';

const { width } = Dimensions.get('window');

// Theme - dark slate header with orange accent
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
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
};

// Subject themes
const subjectThemes: Record<string, { primary: string; light: string; gradient: [string, string, string] }> = {
  'elective-mathematics': { primary: '#22592d', light: '#E8F5E9', gradient: ['#22592d', '#2E7D32', '#388E3C'] },
  'integrated-science': { primary: '#0D47A1', light: '#E3F2FD', gradient: ['#0D47A1', '#1565C0', '#1976D2'] },
  'core-mathematics': { primary: '#E65100', light: '#FFF3E0', gradient: ['#E65100', '#F57C00', '#FF9800'] },
  'elective-biology': { primary: '#1B5E20', light: '#E8F5E9', gradient: ['#1B5E20', '#2E7D32', '#43A047'] },
  'elective-chemistry': { primary: '#6A1B9A', light: '#F3E5F5', gradient: ['#6A1B9A', '#8E24AA', '#9C27B0'] },
  'elective-physics': { primary: '#B71C1C', light: '#FFEBEE', gradient: ['#B71C1C', '#C62828', '#D32F2F'] },
  'english-language': { primary: '#1565C0', light: '#E3F2FD', gradient: ['#1565C0', '#1976D2', '#2196F3'] },
  'social-studies': { primary: '#5D4037', light: '#EFEBE9', gradient: ['#5D4037', '#6D4C41', '#795548'] },
};

// Difficulty colors
const difficultyColors = {
  easy: { bg: '#DCFCE7', text: '#166534', label: 'Easy' },
  medium: { bg: '#FEF3C7', text: '#92400E', label: 'Medium' },
  hard: { bg: '#FEE2E2', text: '#991B1B', label: 'Hard' },
};

// Key point type colors
const keyPointColors = {
  tip: { bg: '#DBEAFE', text: '#1D4ED8', icon: Lightbulb },
  warning: { bg: '#FEE2E2', text: '#DC2626', icon: AlertTriangle },
  important: { bg: '#FEF3C7', text: '#D97706', icon: Star },
  example: { bg: '#D1FAE5', text: '#059669', icon: CheckCircle2 },
};

// Video Card Component - supports both YouTube and uploaded videos
interface VideoCardProps {
  video: ConceptVideo;
  index: number;
  subjectId: string;
}

const VideoCard = ({ video, index, subjectId }: VideoCardProps) => {
  const isYouTube = video.video_type === 'youtube';
  
  const handlePress = async () => {
    if (isYouTube) {
      // Open YouTube links externally
      try {
        await Linking.openURL(video.video_url);
      } catch (error) {
        console.error('Error opening YouTube:', error);
      }
    } else {
      // Navigate to video player screen for uploaded videos
      router.push({
        pathname: `/subject/[id]/video-player`,
        params: {
          id: subjectId,
          videoUrl: video.video_url,
          videoTitle: video.title,
          videoDescription: video.description || '',
        },
      });
    }
  };

  // Extract YouTube thumbnail if available
  const getYouTubeThumbnail = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (match) {
      return `https://img.youtube.com/vi/${match[1]}/mqdefault.jpg`;
    }
    return null;
  };

  const thumbnailUrl = isYouTube ? getYouTubeThumbnail(video.video_url) : null;

  return (
    <TouchableOpacity style={styles.videoCard} onPress={handlePress} activeOpacity={0.7}>
      {/* Thumbnail or Icon */}
      <View style={[styles.videoThumbnail, !isYouTube && { backgroundColor: THEME.slate }]}>
        {thumbnailUrl ? (
          <Image source={{ uri: thumbnailUrl }} style={styles.thumbnailImage} />
        ) : (
          <View style={styles.thumbnailPlaceholder}>
            <Film size={32} color={isYouTube ? '#94A3B8' : THEME.primaryLight} />
          </View>
        )}
        
        {/* Play overlay */}
        <View style={styles.playOverlay}>
          <View style={[styles.playButton, { backgroundColor: isYouTube ? '#FF0000' : THEME.primary }]}>
            <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
          </View>
        </View>
        
        {/* Source badge */}
        <View style={[styles.sourceBadge, { backgroundColor: isYouTube ? '#FF0000' : THEME.primary }]}>
          <Text style={styles.sourceBadgeText}>{isYouTube ? 'YouTube' : 'Video'}</Text>
        </View>
      </View>
      
      {/* Info */}
      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={2}>{video.title}</Text>
        {video.description && (
          <Text style={styles.videoDescription} numberOfLines={1}>{video.description}</Text>
        )}
        <View style={styles.videoAction}>
          {isYouTube ? (
            <>
              <ExternalLink size={14} color={THEME.textSecondary} />
              <Text style={styles.videoActionText}>Open in YouTube</Text>
            </>
          ) : (
            <>
              <Play size={14} color={THEME.primary} />
              <Text style={[styles.videoActionText, { color: THEME.primary }]}>Play Video</Text>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Explanation Section Component
interface ExplanationSectionProps {
  explanation: ConceptExplanation;
  theme: typeof subjectThemes[string];
  isLast: boolean;
}

const ExplanationSection = ({ explanation, theme, isLast }: ExplanationSectionProps) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={[styles.explanationSection, !isLast && styles.explanationSectionBorder]}>
      <TouchableOpacity 
        style={styles.explanationHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}
      >
        <View style={styles.explanationHeaderLeft}>
          <View style={[styles.sectionNumber, { backgroundColor: theme.light }]}>
            <BookOpen size={16} color={theme.primary} />
          </View>
          <Text style={styles.explanationTitle}>{explanation.section_title}</Text>
        </View>
        <ChevronDown 
          size={20} 
          color={THEME.textSecondary}
          style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
        />
      </TouchableOpacity>
      
      {expanded && (
        <View style={styles.explanationContent}>
          <Text style={styles.explanationText}>{explanation.content}</Text>
        </View>
      )}
    </View>
  );
};

// Key Point Component
interface KeyPointItemProps {
  keyPoint: ConceptKeyPoint;
  index: number;
}

const KeyPointItem = ({ keyPoint, index }: KeyPointItemProps) => {
  const colors = keyPointColors[keyPoint.point_type] || keyPointColors.tip;
  const IconComponent = colors.icon;

  return (
    <View style={[styles.keyPointItem, { backgroundColor: colors.bg }]}>
      <IconComponent size={18} color={colors.text} />
      <Text style={[styles.keyPointText, { color: colors.text }]}>{keyPoint.point_text}</Text>
    </View>
  );
};

export default function ConceptDetailScreen() {
  const { id, conceptId } = useLocalSearchParams<{ id: string; conceptId: string }>();
  const [loading, setLoading] = useState(true);
  const [concept, setConcept] = useState<DifficultConcept | null>(null);
  const [activeTab, setActiveTab] = useState<'explanation' | 'videos'>('explanation');

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];

  useEffect(() => {
    loadConcept();
  }, [conceptId]);

  const loadConcept = async () => {
    try {
      setLoading(true);
      const data = await difficultConceptsService.getConceptById(conceptId);
      setConcept(data);
      
      // Increment view count
      if (data) {
        difficultConceptsService.incrementViewCount(conceptId);
      }
    } catch (error) {
      console.error('Error loading concept:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeAreaView>
    );
  }

  if (!concept) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={[THEME.slate, THEME.slateMid]} style={styles.errorHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.errorText}>Concept not found</Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  const difficulty = difficultyColors[concept.difficulty_level] || difficultyColors.medium;
  const hasVideos = (concept.videos?.length || 0) > 0;
  const hasExplanations = (concept.explanations?.length || 0) > 0;
  const hasKeyPoints = (concept.key_points?.length || 0) > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={[THEME.slate, THEME.slateMid]} style={styles.header}>
          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View style={styles.headerContent}>
            <Text style={styles.conceptTitle}>{concept.title}</Text>
            
            {concept.description && (
              <Text style={styles.conceptDescription}>{concept.description}</Text>
            )}

            {/* Meta info */}
            <View style={styles.metaRow}>
              {concept.topic_area && (
                <View style={styles.metaItem}>
                  <Layers size={14} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.metaItemText}>{concept.topic_area}</Text>
                </View>
              )}
              {concept.year_level && (
                <View style={styles.metaItem}>
                  <Target size={14} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.metaItemText}>{concept.year_level}</Text>
                </View>
              )}
            </View>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {/* Key Points Section */}
          {hasKeyPoints && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Zap size={20} color={THEME.warning} />
                <Text style={styles.sectionTitle}>Key Points</Text>
              </View>
              <View style={styles.keyPointsList}>
                {concept.key_points?.map((point, index) => (
                  <KeyPointItem key={point.id} keyPoint={point} index={index} />
                ))}
              </View>
            </View>
          )}

          {/* Tabs */}
          {(hasVideos || hasExplanations) && (
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === 'explanation' && [styles.tabActive, { borderColor: theme.primary }],
                ]}
                onPress={() => setActiveTab('explanation')}
              >
                <FileText size={18} color={activeTab === 'explanation' ? theme.primary : THEME.textSecondary} />
                <Text style={[
                  styles.tabText,
                  activeTab === 'explanation' && { color: theme.primary, fontWeight: '700' },
                ]}>
                  Written Guide
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === 'videos' && [styles.tabActive, { borderColor: theme.primary }],
                ]}
                onPress={() => setActiveTab('videos')}
              >
                <Film size={18} color={activeTab === 'videos' ? theme.primary : THEME.textSecondary} />
                <Text style={[
                  styles.tabText,
                  activeTab === 'videos' && { color: theme.primary, fontWeight: '700' },
                ]}>
                  Videos ({concept.videos?.length || 0})
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Explanations Tab Content */}
          {activeTab === 'explanation' && hasExplanations && (
            <View style={styles.explanationsContainer}>
              {concept.explanations?.map((explanation, index) => (
                <ExplanationSection
                  key={explanation.id}
                  explanation={explanation}
                  theme={theme}
                  isLast={index === (concept.explanations?.length || 0) - 1}
                />
              ))}
            </View>
          )}

          {/* No explanations message */}
          {activeTab === 'explanation' && !hasExplanations && (
            <View style={styles.emptyTabContent}>
              <FileText size={40} color={THEME.textSecondary} />
              <Text style={styles.emptyTabTitle}>No Written Guide Yet</Text>
              <Text style={styles.emptyTabText}>
                A detailed explanation for this concept will be added soon.
              </Text>
            </View>
          )}

          {/* Videos Tab Content */}
          {activeTab === 'videos' && hasVideos && (
            <View style={styles.videosContainer}>
              {concept.videos?.map((video, index) => (
                <VideoCard 
                  key={video.id} 
                  video={video} 
                  index={index}
                  subjectId={subjectSlug}
                />
              ))}
            </View>
          )}

          {/* No videos message */}
          {activeTab === 'videos' && !hasVideos && (
            <View style={styles.emptyTabContent}>
              <Film size={40} color={THEME.textSecondary} />
              <Text style={styles.emptyTabTitle}>No Videos Yet</Text>
              <Text style={styles.emptyTabText}>
                Video tutorials for this concept will be added soon.
              </Text>
            </View>
          )}
        </View>

        {/* Bottom padding */}
        <View style={{ height: 40 }} />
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
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 12,
    paddingBottom: 28,
  },
  errorHeader: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 40 : 20,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  shareButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    paddingHorizontal: 20,
  },
  difficultyBadgeLarge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  difficultyTextLarge: {
    fontSize: 12,
    fontWeight: '700',
  },
  conceptTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 10,
    lineHeight: 32,
  },
  conceptDescription: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 22,
    marginBottom: 16,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaItemText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
  },
  content: {
    padding: 16,
    marginTop: -12,
  },
  section: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  keyPointsList: {
    gap: 10,
  },
  keyPointItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
    borderRadius: 12,
  },
  keyPointText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  tabActive: {
    backgroundColor: THEME.white,
  },
  tabText: {
    fontSize: 14,
    color: THEME.textSecondary,
    fontWeight: '600',
  },
  explanationsContainer: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  explanationSection: {
    padding: 16,
  },
  explanationSectionBorder: {
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  explanationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  explanationHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  sectionNumber: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: THEME.textPrimary,
    flex: 1,
  },
  explanationContent: {
    marginTop: 14,
    paddingLeft: 48,
  },
  explanationText: {
    fontSize: 15,
    color: THEME.textSecondary,
    lineHeight: 24,
  },
  videosContainer: {
    gap: 12,
  },
  videoCard: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  videoThumbnail: {
    height: 140,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  thumbnailPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E2E8F0',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  playButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  sourceBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  sourceBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  videoInfo: {
    padding: 14,
  },
  videoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textPrimary,
    marginBottom: 4,
  },
  videoDescription: {
    fontSize: 13,
    color: THEME.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  videoAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  videoActionText: {
    fontSize: 13,
    fontWeight: '500',
    color: THEME.textMuted,
  },
  emptyTabContent: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: THEME.white,
    borderRadius: 16,
  },
  emptyTabTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyTabText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
