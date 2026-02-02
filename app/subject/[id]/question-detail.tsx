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
  Platform,
  Modal,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  FileText,
  Play,
  CheckCircle,
  Circle,
  Calendar,
  Award,
  BookOpen,
  Lightbulb,
  ChevronDown,
  Video,
  Clock,
  X,
  RotateCcw,
  ExternalLink,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Video as ExpoVideo, ResizeMode, AVPlaybackStatus } from 'expo-av';
import {
  pastQuestionsService,
  PastQuestion,
  QuestionAnswer,
  QuestionVideo,
} from '@/lib/supabase';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Theme colors
const THEME = {
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  primary: '#3B82F6',
  primaryLight: '#60A5FA',
  primaryBg: '#DBEAFE',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  successBg: '#D1FAE5',
  warning: '#F59E0B',
  danger: '#EF4444',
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



// Answer Section Component
interface AnswerSectionProps {
  answer: QuestionAnswer;
  theme: typeof subjectThemes[string];
  index: number;
}

const AnswerSection = ({ answer, theme, index }: AnswerSectionProps) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <View style={styles.answerSection}>
      {/* Answer Text */}
      <View style={styles.answerContent}>
        <View style={[styles.answerIcon, { backgroundColor: THEME.successBg }]}>
          <CheckCircle size={18} color={THEME.success} />
        </View>
        <View style={styles.answerTextContainer}>
          <Text style={styles.answerLabel}>Answer</Text>
          <Text style={styles.answerText}>{answer.answer_text}</Text>
        </View>
      </View>

      {/* Explanation */}
      {answer.explanation && (
        <TouchableOpacity
          style={styles.explanationSection}
          onPress={() => setExpanded(!expanded)}
          activeOpacity={0.7}
        >
          <View style={styles.explanationHeader}>
            <View style={styles.explanationHeaderLeft}>
              <Lightbulb size={18} color={theme.primary} />
              <Text style={[styles.explanationTitle, { color: theme.primary }]}>Explanation</Text>
            </View>
            <ChevronDown
              size={18}
              color={theme.primary}
              style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}
            />
          </View>
          {expanded && (
            <Text style={styles.explanationText}>{answer.explanation}</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Steps */}
      {answer.steps && (
        <View style={styles.stepsSection}>
          <View style={styles.stepsHeader}>
            <BookOpen size={18} color={theme.primary} />
            <Text style={[styles.stepsTitle, { color: theme.primary }]}>Step-by-Step Solution</Text>
          </View>
          <Text style={styles.stepsText}>{answer.steps}</Text>
        </View>
      )}
    </View>
  );
};

// Video Card Component - WhatsApp style with thumbnail
interface VideoCardProps {
  video: QuestionVideo;
  theme: typeof subjectThemes[string];
  onOpenFullscreen: (video: QuestionVideo) => void;
}

const VideoCard = ({ video, theme, onOpenFullscreen }: VideoCardProps) => {
  const formatDuration = (seconds?: number) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.videoCard}>
      <View style={styles.videoHeader}>
        <View style={[styles.videoIcon, { backgroundColor: theme.light }]}>
          <Video size={18} color={theme.primary} />
        </View>
        <View style={styles.videoInfo}>
          <Text style={styles.videoTitle}>{video.title || 'Video Explanation'}</Text>
          {video.duration_seconds && (
            <View style={styles.videoDuration}>
              <Clock size={12} color={THEME.textSecondary} />
              <Text style={styles.videoDurationText}>{formatDuration(video.duration_seconds)}</Text>
            </View>
          )}
        </View>
      </View>

      {video.description && (
        <Text style={styles.videoDescription}>{video.description}</Text>
      )}

      {/* WhatsApp-style video thumbnail with play button */}
      <TouchableOpacity 
        style={styles.videoThumbnail}
        onPress={() => onOpenFullscreen(video)}
        activeOpacity={0.9}
      >
        {/* Thumbnail image if available */}
        {video.thumbnail_url ? (
          <Image 
            source={{ uri: video.thumbnail_url }} 
            style={styles.thumbnailImage}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.thumbnailPlaceholder, { backgroundColor: theme.light }]}>
            <Video size={40} color={theme.primary} />
          </View>
        )}
        
        {/* Gradient overlay */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.6)']}
          style={styles.thumbnailOverlay}
        />
        
        {/* Play button */}
        <View style={styles.playButtonContainer}>
          <View style={[styles.playButton, { backgroundColor: theme.primary }]}>
            <Play size={28} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 3 }} />
          </View>
        </View>
        
        {/* Tap to watch label */}
        <View style={styles.tapToWatchContainer}>
          <Text style={styles.tapToWatchText}>Tap to watch</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

// Fullscreen Video Modal - Using expo-av for better format support
interface VideoModalProps {
  visible: boolean;
  video: QuestionVideo | null;
  onClose: () => void;
  theme: typeof subjectThemes[string];
}

const VideoModal = ({ visible, video, onClose, theme }: VideoModalProps) => {
  const videoRef = useRef<ExpoVideo>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (visible && video) {
      console.log('Loading video URL:', video.video_url);
      setIsLoading(true);
      setHasError(false);
      setErrorMessage('');
    }
  }, [visible, video]);

  const handlePlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setIsLoading(false);
      if (status.didJustFinish) {
        // Video finished playing
      }
    } else if (status.error) {
      console.error('Video playback error:', status.error);
      setHasError(true);
      setErrorMessage(status.error);
      setIsLoading(false);
    }
  };

  const handleRetry = async () => {
    setHasError(false);
    setIsLoading(true);
    if (videoRef.current) {
      try {
        await videoRef.current.unloadAsync();
        await videoRef.current.loadAsync({ uri: video?.video_url || '' }, {}, false);
        await videoRef.current.playAsync();
      } catch (e) {
        console.error('Retry failed:', e);
        setHasError(true);
      }
    }
  };

  // Open video in native browser/player - works with all formats
  const handleOpenExternal = async () => {
    if (!video?.video_url) return;
    
    try {
      const canOpen = await Linking.canOpenURL(video.video_url);
      if (canOpen) {
        await Linking.openURL(video.video_url);
      } else {
        Alert.alert('Error', 'Cannot open this video URL');
      }
    } catch (e) {
      console.error('Failed to open external:', e);
      Alert.alert('Error', 'Failed to open video in browser');
    }
  };

  if (!video) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#000" />
        
        {/* Header */}
        <SafeAreaView style={styles.modalHeader}>
          <TouchableOpacity style={styles.modalCloseButton} onPress={onClose}>
            <X size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.modalTitle} numberOfLines={1}>{video.title || 'Video'}</Text>
          <View style={{ width: 44 }} />
        </SafeAreaView>

        {/* Video Player */}
        <View style={styles.modalVideoContainer}>
          {isLoading && (
            <View style={styles.videoLoadingOverlay}>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.videoLoadingText}>Loading video...</Text>
            </View>
          )}
          
          {hasError ? (
            <View style={styles.videoErrorOverlay}>
              <Video size={48} color="#EF4444" />
              <Text style={styles.videoErrorText}>Failed to load video</Text>
              <Text style={styles.videoErrorSubtext}>
                {errorMessage || 'The video format may not be supported'}
              </Text>
              <View style={styles.errorButtonsRow}>
                <TouchableOpacity 
                  style={[styles.retryButton, { backgroundColor: theme.primary }]}
                  onPress={handleRetry}
                >
                  <RotateCcw size={16} color="#FFFFFF" />
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.retryButton, { backgroundColor: '#475569', marginLeft: 12 }]}
                  onPress={handleOpenExternal}
                >
                  <ExternalLink size={16} color="#FFFFFF" />
                  <Text style={styles.retryButtonText}>Open in Browser</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <ExpoVideo
              ref={videoRef}
              source={{ uri: video.video_url }}
              style={styles.modalVideoPlayer}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={visible}
              isLooping={false}
              onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
              onError={(error) => {
                console.error('Video error:', error);
                setHasError(true);
                setIsLoading(false);
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

export default function QuestionDetailScreen() {
  const { id, questionId } = useLocalSearchParams<{ id: string; questionId: string }>();
  const [loading, setLoading] = useState(true);
  const [question, setQuestion] = useState<PastQuestion | null>(null);
  const [activeTab, setActiveTab] = useState<'answer' | 'video'>('answer');
  const [selectedVideo, setSelectedVideo] = useState<QuestionVideo | null>(null);
  const [showVideoModal, setShowVideoModal] = useState(false);

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];

  useEffect(() => {
    loadQuestion();
  }, [questionId]);

  const loadQuestion = async () => {
    try {
      setLoading(true);
      const data = await pastQuestionsService.getQuestionById(questionId);
      setQuestion(data);

      // Increment view count
      if (data) {
        pastQuestionsService.incrementViewCount(questionId);
      }
    } catch (error) {
      console.error('Error loading question:', error);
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

  if (!question) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={[THEME.slate, THEME.slateMid]} style={styles.errorHeader}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.errorText}>Question not found</Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  const hasAnswers = (question.answers?.length || 0) > 0;
  const hasVideos = (question.videos?.length || 0) > 0;
  const isObjective = question.question_type === 'objective';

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
            {/* Meta info */}
            <View style={styles.metaRow}>
              {question.exam_year && (
                <View style={styles.metaBadge}>
                  <Calendar size={14} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.metaBadgeText}>{question.exam_year}</Text>
                </View>
              )}
              {question.marks && (
                <View style={styles.metaBadge}>
                  <Award size={14} color="rgba(255,255,255,0.9)" />
                  <Text style={styles.metaBadgeText}>{question.marks} mark{question.marks > 1 ? 's' : ''}</Text>
                </View>
              )}
            </View>

            <Text style={styles.questionLabel}>
              Question {question.question_number || ''}
            </Text>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.content}>
          {/* Question Card */}
          <View style={styles.questionCard}>
            <Text style={styles.questionText}>{question.question_text}</Text>

            {/* Options for objective questions */}
            {isObjective && question.options && question.options.length > 0 && (
              <View style={styles.optionsContainer}>
                {question.options.map((option) => (
                  <View
                    key={option.id}
                    style={[
                      styles.optionItem,
                      option.is_correct && styles.optionCorrect,
                    ]}
                  >
                    <View style={[
                      styles.optionLetter,
                      option.is_correct && { backgroundColor: THEME.success },
                    ]}>
                      <Text style={[
                        styles.optionLetterText,
                        option.is_correct && { color: '#FFFFFF' },
                      ]}>
                        {option.option_letter}
                      </Text>
                    </View>
                    <Text style={[
                      styles.optionText,
                      option.is_correct && styles.optionTextCorrect,
                    ]}>
                      {option.option_text}
                    </Text>
                    {option.is_correct && (
                      <CheckCircle size={18} color={THEME.success} />
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Tabs */}
          {(hasAnswers || hasVideos) && (
            <View style={styles.tabsContainer}>
              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === 'answer' && { backgroundColor: theme.primary },
                ]}
                onPress={() => setActiveTab('answer')}
                activeOpacity={0.7}
              >
                <FileText size={18} color={activeTab === 'answer' ? '#FFFFFF' : THEME.textSecondary} />
                <Text style={[
                  styles.tabText,
                  activeTab === 'answer' && styles.tabTextActive,
                ]}>
                  Written Answer
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tab,
                  activeTab === 'video' && { backgroundColor: theme.primary },
                ]}
                onPress={() => setActiveTab('video')}
                activeOpacity={0.7}
              >
                <Play size={18} color={activeTab === 'video' ? '#FFFFFF' : THEME.textSecondary} />
                <Text style={[
                  styles.tabText,
                  activeTab === 'video' && styles.tabTextActive,
                ]}>
                  Video Explanation
                </Text>
                {hasVideos && (
                  <View style={styles.tabBadge}>
                    <Text style={styles.tabBadgeText}>{question.videos?.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Tab Content */}
          {activeTab === 'answer' && (
            <View style={styles.tabContent}>
              {hasAnswers ? (
                question.answers?.map((answer, index) => (
                  <AnswerSection
                    key={answer.id}
                    answer={answer}
                    theme={theme}
                    index={index}
                  />
                ))
              ) : (
                <View style={styles.emptyContent}>
                  <FileText size={40} color={THEME.textSecondary} />
                  <Text style={styles.emptyTitle}>No Written Answer Yet</Text>
                  <Text style={styles.emptyText}>
                    The answer for this question will be added soon.
                  </Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'video' && (
            <View style={styles.tabContent}>
              {hasVideos ? (
                question.videos?.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    theme={theme}
                    onOpenFullscreen={(v) => {
                      setSelectedVideo(v);
                      setShowVideoModal(true);
                    }}
                  />
                ))
              ) : (
                <View style={styles.emptyContent}>
                  <Video size={40} color={THEME.textSecondary} />
                  <Text style={styles.emptyTitle}>No Video Yet</Text>
                  <Text style={styles.emptyText}>
                    A video explanation will be added soon.
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Video Modal */}
      <VideoModal
        visible={showVideoModal}
        video={selectedVideo}
        onClose={() => {
          setShowVideoModal(false);
          setSelectedVideo(null);
        }}
        theme={theme}
      />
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
    paddingBottom: 24,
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
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  backButton: {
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
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  metaBadgeText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  questionLabel: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  content: {
    padding: 16,
    marginTop: -8,
  },
  questionCard: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  questionText: {
    fontSize: 16,
    color: THEME.textPrimary,
    lineHeight: 26,
  },
  optionsContainer: {
    marginTop: 20,
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: THEME.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  optionCorrect: {
    backgroundColor: THEME.successBg,
    borderColor: THEME.success,
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: THEME.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: THEME.textPrimary,
  },
  optionTextCorrect: {
    fontWeight: '600',
    color: THEME.success,
  },
  tabsContainer: {
    flexDirection: 'row',
    gap: 10,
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
    borderWidth: 1,
    borderColor: THEME.border,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabBadge: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tabBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tabContent: {
    gap: 16,
  },
  answerSection: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  answerContent: {
    flexDirection: 'row',
    padding: 16,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  answerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  answerTextContainer: {
    flex: 1,
  },
  answerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.success,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  answerText: {
    fontSize: 16,
    color: THEME.textPrimary,
    lineHeight: 24,
    fontWeight: '600',
  },
  explanationSection: {
    padding: 16,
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
    gap: 10,
  },
  explanationTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  explanationText: {
    fontSize: 15,
    color: THEME.textSecondary,
    lineHeight: 24,
    marginTop: 12,
  },
  stepsSection: {
    padding: 16,
  },
  stepsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  stepsTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  stepsText: {
    fontSize: 15,
    color: THEME.textSecondary,
    lineHeight: 24,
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
  videoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  videoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfo: {
    flex: 1,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  videoDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  videoDurationText: {
    fontSize: 12,
    color: THEME.textSecondary,
  },
  videoDescription: {
    fontSize: 14,
    color: THEME.textSecondary,
    lineHeight: 20,
    padding: 16,
    paddingTop: 0,
    marginTop: -8,
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoThumbnail: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#1a1a2e',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 12,
  },
  thumbnailImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  playButtonContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  tapToWatchContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  tapToWatchText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  modalCloseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginHorizontal: 12,
  },
  modalVideoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalVideoPlayer: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * (9/16),
  },
  videoLoadingOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  videoLoadingText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 12,
  },
  videoErrorOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    padding: 20,
  },
  videoErrorText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  videoErrorSubtext: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  errorButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContent: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: THEME.white,
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
