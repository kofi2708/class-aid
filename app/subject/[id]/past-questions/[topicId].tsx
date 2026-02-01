import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
  Modal,
  Platform,
  FlatList,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { 
  ArrowLeft, 
  FileText,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  BookOpen,
  Play,
  Pause,
  Download,
  CheckCircle,
  Circle,
  Eye,
  EyeOff,
  Video,
  FileQuestion,
  Lightbulb,
  X,
  ExternalLink,
  Clock,
  Hash,
  Volume2,
  VolumeX,
  Maximize,
  RotateCcw,
  SkipBack,
  SkipForward,
  Archive,
  CheckSquare,
  Square,
  Filter,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Video as ExpoVideo, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { getQuestionsForTopic, getTopicName, addDataChangeListener, loadFromDatabase, Question as SharedQuestion } from '@/lib/pastQuestionsData';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

// MathText Component - Renders text with mathematical equations using KaTeX
interface MathTextProps {
  children: string;
  style?: any;
  fontSize?: number;
  color?: string;
  lineHeight?: number;
}

const MathText = ({ children, style, fontSize = 16, color = '#1A1A1A', lineHeight = 1.6 }: MathTextProps) => {
  const [webViewHeight, setWebViewHeight] = useState(fontSize * lineHeight * 2);
  
  // Check if text contains math (LaTeX patterns)
  const hasMath = useMemo(() => {
    if (!children) return false;
    // Check for LaTeX delimiters: $...$, $$...$$, \(...\), \[...\]
    return /\$.*?\$|\\\(.*?\\\)|\\\[.*?\\\]|\\frac|\\sqrt|\\sum|\\int|\\lim|\\infty|\\alpha|\\beta|\\gamma|\\theta|\\pi|\\Delta|\\Sigma|\\times|\\div|\\pm|\\leq|\\geq|\\neq|\\approx|\^{|\_{|\\cdot|\\rightarrow|\\leftarrow|\\Rightarrow|\\Leftarrow/.test(children);
  }, [children]);

  // If no math detected, render as plain text
  if (!hasMath) {
    return <Text style={[{ fontSize, color, lineHeight: fontSize * lineHeight }, style]}>{children}</Text>;
  }

  // Escape special characters for HTML and process math
  const processedText = useMemo(() => {
    let text = children
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    
    // Convert common math notations if not already in LaTeX
    // Handle superscripts like x^2 or x^{10}
    text = text.replace(/\^(\d+)/g, '^{$1}');
    // Handle subscripts like x_1 or x_{10}  
    text = text.replace(/_(\d+)/g, '_{$1}');
    
    return text;
  }, [children]);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
      <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
      <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { 
          background: transparent; 
          font-family: 'Times New Roman', Georgia, serif;
          font-size: ${fontSize}px;
          line-height: ${lineHeight};
          color: ${color};
          overflow: hidden;
        }
        #content {
          padding: 4px 0;
          word-wrap: break-word;
        }
        .katex { 
          font-size: 1em !important; 
        }
        .katex-display {
          margin: 0.5em 0 !important;
          overflow-x: auto;
          overflow-y: hidden;
        }
      </style>
    </head>
    <body>
      <div id="content">${processedText}</div>
      <script>
        document.addEventListener("DOMContentLoaded", function() {
          renderMathInElement(document.getElementById("content"), {
            delimiters: [
              {left: "$$", right: "$$", display: true},
              {left: "$", right: "$", display: false},
              {left: "\\\\(", right: "\\\\)", display: false},
              {left: "\\\\[", right: "\\\\]", display: true}
            ],
            throwOnError: false,
            trust: true
          });
          
          setTimeout(function() {
            const height = document.getElementById("content").scrollHeight;
            window.ReactNativeWebView.postMessage(JSON.stringify({ height: height + 8 }));
          }, 100);
        });
      </script>
    </body>
    </html>
  `;

  return (
    <View style={[{ minHeight: webViewHeight }, style]}>
      <WebView
        source={{ html: htmlContent }}
        style={{ 
          height: webViewHeight, 
          backgroundColor: 'transparent',
          opacity: 0.99, // Fixes rendering issues on Android
        }}
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.height && data.height > 0) {
              setWebViewHeight(Math.max(data.height, fontSize * lineHeight));
            }
          } catch (e) {
            // Ignore parse errors
          }
        }}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />
    </View>
  );
};

// Academic Black & White Theme - Exam Paper Style
const subjectColors: Record<string, { color: string; backgroundColor: string }> = {
  'elective-mathematics': { color: '#1A1A1A', backgroundColor: '#FFFFFF' },
  'integrated-science': { color: '#1A1A1A', backgroundColor: '#FFFFFF' },
  'core-mathematics': { color: '#1A1A1A', backgroundColor: '#FFFFFF' },
  'elective-biology': { color: '#1A1A1A', backgroundColor: '#FFFFFF' },
  'elective-chemistry': { color: '#1A1A1A', backgroundColor: '#FFFFFF' },
  'elective-physics': { color: '#1A1A1A', backgroundColor: '#FFFFFF' },
};

// Local interface for component (without topicId since it's in the route)
interface LocalQuestion {
  id: string;
  year: string;
  questionNumber: string;
  questionText: string;
  options?: string[];
  solution: {
    steps: string[];
    finalAnswer: string;
    explanation: string;
  };
  videoUrl: string;
  videoDuration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
}

interface QuestionNavigatorProps {
  currentIndex: number;
  totalQuestions: number;
  onPrevious: () => void;
  onNext: () => void;
  color: string;
}

const QuestionNavigator = ({ currentIndex, totalQuestions, onPrevious, onNext, color }: QuestionNavigatorProps) => {
  return (
    <View style={styles.navigator}>
      <TouchableOpacity 
        style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
        onPress={onPrevious}
        disabled={currentIndex === 0}
      >
        <ChevronLeft size={24} color={currentIndex === 0 ? '#D1D1D6' : color} />
      </TouchableOpacity>
      
      <View style={styles.navIndicator}>
        <Text style={styles.navText}>
          <Text style={[styles.navTextBold, { color }]}>{currentIndex + 1}</Text>
          <Text style={styles.navTextLight}> of {totalQuestions}</Text>
        </Text>
      </View>
      
      <TouchableOpacity 
        style={[styles.navButton, currentIndex === totalQuestions - 1 && styles.navButtonDisabled]}
        onPress={onNext}
        disabled={currentIndex === totalQuestions - 1}
      >
        <ChevronRight size={24} color={currentIndex === totalQuestions - 1 ? '#D1D1D6' : color} />
      </TouchableOpacity>
    </View>
  );
};

interface QuestionCardProps {
  question: LocalQuestion;
  color: string;
  backgroundColor: string;
  questionNumber: number;
  isArchived: boolean;
  onToggleArchive: (questionId: string) => void;
}

const QuestionCard = ({ question, color, backgroundColor, questionNumber, isArchived, onToggleArchive }: QuestionCardProps) => {
  const [showSolution, setShowSolution] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const archiveScaleAnim = useRef(new Animated.Value(1)).current;
  
  // Handle archive button press with animation
  const handleArchivePress = () => {
    Animated.sequence([
      Animated.timing(archiveScaleAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(archiveScaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
    onToggleArchive(question.id);
  };
  
  // Video player states
  const videoRef = useRef<ExpoVideo>(null);
  const [videoStatus, setVideoStatus] = useState<AVPlaybackStatus | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoLoading, setVideoLoading] = useState(true);
  const [videoError, setVideoError] = useState<string | null>(null);

  const getDifficultyColor = (difficulty: string) => {
    // Academic grayscale for difficulty
    switch (difficulty) {
      case 'Easy': return '#666666';
      case 'Medium': return '#444444';
      case 'Hard': return '#1A1A1A';
      default: return '#666666';
    }
  };

  // Video control functions
  const handlePlayPause = async () => {
    if (videoRef.current) {
      if (isPlaying) {
        await videoRef.current.pauseAsync();
      } else {
        await videoRef.current.playAsync();
      }
    }
  };

  const handleMute = async () => {
    if (videoRef.current) {
      await videoRef.current.setIsMutedAsync(!isMuted);
      setIsMuted(!isMuted);
    }
  };

  const handleSeek = async (forward: boolean) => {
    if (videoRef.current && videoStatus && 'positionMillis' in videoStatus) {
      const seekAmount = 10000;
      const newPosition = forward 
        ? videoStatus.positionMillis + seekAmount 
        : Math.max(0, videoStatus.positionMillis - seekAmount);
      await videoRef.current.setPositionAsync(newPosition);
    }
  };

  const handleRestart = async () => {
    if (videoRef.current) {
      await videoRef.current.setPositionAsync(0);
      await videoRef.current.playAsync();
    }
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    setVideoStatus(status);
    if (status.isLoaded) {
      setIsPlaying(status.isPlaying);
      setVideoLoading(false);
      setVideoError(null);
    } else if ('error' in status && status.error) {
      setVideoError(status.error);
      setVideoLoading(false);
    }
  };

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getProgress = () => {
    if (videoStatus && 'positionMillis' in videoStatus && 'durationMillis' in videoStatus && videoStatus.durationMillis) {
      return (videoStatus.positionMillis / videoStatus.durationMillis) * 100;
    }
    return 0;
  };

  const handleCloseVideo = async () => {
    if (videoRef.current) {
      await videoRef.current.pauseAsync();
    }
    setShowVideo(false);
    setVideoLoading(true);
    setVideoError(null);
  };

  const hasVideo = question.videoUrl && question.videoUrl.trim() !== '';

  return (
    <View style={styles.questionCard}>
      {/* Academic Header Bar - Black and White */}
      <View style={[styles.academicHeaderBar, { backgroundColor: '#1A1A1A' }]}>
        <View style={styles.questionNumberContainer}>
          <Text style={styles.questionLabel}>QUESTION</Text>
          <Text style={styles.questionNumberLarge}>{questionNumber}</Text>
        </View>
        <View style={styles.academicHeaderRight}>
          <View style={styles.examYearBadge}>
            <Text style={styles.examYearText}>WASSCE {question.year}</Text>
          </View>
          <View style={[styles.marksBadgeAcademic, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
            <Text style={styles.marksTextAcademic}>{question.marks} MARKS</Text>
          </View>
        </View>
      </View>

      {/* Difficulty Indicator - Grayscale */}
      <View style={styles.difficultyStrip}>
        <View style={[styles.difficultyIndicator, { backgroundColor: getDifficultyColor(question.difficulty) }]} />
        <Text style={[styles.difficultyLabel, { color: getDifficultyColor(question.difficulty) }]}>
          {question.difficulty.toUpperCase()} LEVEL
        </Text>
      </View>

      {/* Question Content */}
      <View style={styles.questionBody}>
        <MathText 
          fontSize={16} 
          color="#1A1A1A" 
          lineHeight={1.7}
          style={styles.questionTextAcademic}
        >
          {question.questionText}
        </MathText>
      </View>

      {/* Options if available */}
      {question.options && question.options.length > 0 && (
        <View style={styles.optionsContainerAcademic}>
          {question.options.map((option, index) => (
            <View key={index} style={styles.optionItemAcademic}>
              <View style={[styles.optionLetterAcademic, { borderColor: '#1A1A1A' }]}>
                <Text style={[styles.optionLetterTextAcademic, { color: '#1A1A1A' }]}>
                  {String.fromCharCode(65 + index)}
                </Text>
              </View>
              <View style={styles.optionTextWrapper}>
                <MathText 
                  fontSize={15} 
                  color="#1A1A1A" 
                  lineHeight={1.6}
                >
                  {option}
                </MathText>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Divider */}
      <View style={styles.academicDivider} />

      {/* Action Buttons - Academic Style Black & White */}
      <View style={styles.actionButtonsAcademic}>
        {/* Video Solution Button */}
        <TouchableOpacity 
          style={[
            styles.academicButton, 
            hasVideo ? [styles.academicButtonPrimary, { backgroundColor: '#1A1A1A' }] : styles.academicButtonDisabled
          ]}
          onPress={() => hasVideo && setShowVideo(true)}
          disabled={!hasVideo}
          activeOpacity={0.7}
        >
          <View style={styles.academicButtonIcon}>
            {hasVideo ? (
              <Play size={20} color="#FFFFFF" fill="#FFFFFF" />
            ) : (
              <Video size={20} color="#9CA3AF" />
            )}
          </View>
          <View style={styles.academicButtonTextContainer}>
            <Text style={[
              styles.academicButtonTitle,
              { color: hasVideo ? '#FFFFFF' : '#9CA3AF' }
            ]}>
              {hasVideo ? 'VIDEO SOLUTION' : 'NO VIDEO'}
            </Text>
            {hasVideo && question.videoDuration && (
              <Text style={styles.academicButtonSubtitle}>Duration: {question.videoDuration}</Text>
            )}
          </View>
          {hasVideo && (
            <View style={styles.academicButtonArrow}>
              <ChevronRight size={18} color="rgba(255,255,255,0.7)" />
            </View>
          )}
        </TouchableOpacity>

        {/* Text Answer Button */}
        <TouchableOpacity 
          style={[
            styles.academicButton,
            showSolution ? [styles.academicButtonPrimary, { backgroundColor: '#333333' }] : styles.academicButtonOutlineBlack
          ]}
          onPress={() => setShowSolution(!showSolution)}
          activeOpacity={0.7}
        >
          <View style={[
            styles.academicButtonIcon,
            !showSolution && { backgroundColor: '#F5F5F5' }
          ]}>
            {showSolution ? (
              <EyeOff size={20} color="#FFFFFF" />
            ) : (
              <FileText size={20} color="#1A1A1A" />
            )}
          </View>
          <View style={styles.academicButtonTextContainer}>
            <Text style={[
              styles.academicButtonTitle,
              { color: showSolution ? '#FFFFFF' : '#1A1A1A' }
            ]}>
              {showSolution ? 'HIDE SOLUTION' : 'WRITTEN SOLUTION'}
            </Text>
            {!showSolution && (
              <Text style={[styles.academicButtonSubtitleDark, { color: '#666666' }]}>Step-by-step working</Text>
            )}
          </View>
          <View style={styles.academicButtonArrow}>
            {showSolution ? (
              <ChevronUp size={18} color="rgba(255,255,255,0.7)" />
            ) : (
              <ChevronDown size={18} color="#666666" />
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Archive Question Button - Always Visible */}
      <View style={styles.archiveButtonContainer}>
        <Animated.View style={{ transform: [{ scale: archiveScaleAnim }] }}>
          <TouchableOpacity 
            style={[
              styles.archiveButton,
              isArchived && styles.archiveButtonActive
            ]}
            onPress={handleArchivePress}
            activeOpacity={0.7}
          >
            <View style={[
              styles.archiveButtonIcon,
              isArchived && styles.archiveButtonIconActive
            ]}>
              {isArchived ? (
                <CheckSquare size={20} color="#FFFFFF" strokeWidth={2.5} />
              ) : (
                <Square size={20} color="#1A1A1A" strokeWidth={2} />
              )}
            </View>
            <View style={styles.archiveButtonTextContainer}>
              <Text style={[
                styles.archiveButtonTitle,
                isArchived && styles.archiveButtonTitleActive
              ]}>
                {isArchived ? 'QUESTION COMPLETED' : 'MARK AS COMPLETED'}
              </Text>
              <Text style={[
                styles.archiveButtonSubtitle,
                isArchived && styles.archiveButtonSubtitleActive
              ]}>
                {isArchived ? 'Tap to unmark this question' : 'Archive this question after reviewing'}
              </Text>
            </View>
            {isArchived && (
              <View style={styles.archiveCheckmark}>
                <CheckCircle size={24} color="#FFFFFF" fill="#1A1A1A" />
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Solution (Text Answer) - Academic Style */}
      {showSolution && (
        <View style={styles.solutionContainerAcademic}>
          {/* Solution Header */}
          <View style={[styles.solutionHeaderAcademic, { borderLeftColor: '#1A1A1A' }]}>
            <BookOpen size={22} color="#1A1A1A" strokeWidth={2} />
            <View style={styles.solutionHeaderTextContainer}>
              <Text style={styles.solutionHeaderLabel}>DETAILED SOLUTION</Text>
              <Text style={styles.solutionHeaderSub}>Step-by-Step Working</Text>
            </View>
          </View>

          {/* Steps */}
          <View style={styles.stepsSectionAcademic}>
            {question.solution.steps.map((step, index) => (
              <View key={index} style={styles.stepItemAcademic}>
                <View style={styles.stepIndicator}>
                  <View style={[styles.stepNumberAcademic, { backgroundColor: '#1A1A1A' }]}>
                    <Text style={styles.stepNumberTextAcademic}>{index + 1}</Text>
                  </View>
                  {index < question.solution.steps.length - 1 && (
                    <View style={[styles.stepConnector, { backgroundColor: '#D1D5DB' }]} />
                  )}
                </View>
                <View style={styles.stepContentAcademic}>
                  <MathText 
                    fontSize={15} 
                    color="#1A1A1A" 
                    lineHeight={1.6}
                  >
                    {step}
                  </MathText>
                </View>
              </View>
            ))}
          </View>

          {/* Final Answer Box */}
          <View style={[styles.finalAnswerAcademic, { borderColor: '#1A1A1A' }]}>
            <View style={[styles.finalAnswerStrip, { backgroundColor: '#1A1A1A' }]} />
            <View style={styles.finalAnswerContent}>
              <View style={styles.finalAnswerLabelContainer}>
                <CheckCircle size={18} color="#1A1A1A" strokeWidth={2.5} />
                <Text style={[styles.finalAnswerLabel, { color: '#1A1A1A' }]}>FINAL ANSWER</Text>
              </View>
              <MathText 
                fontSize={18} 
                color="#1A1A1A" 
                lineHeight={1.5}
                style={styles.finalAnswerTextAcademic}
              >
                {question.solution.finalAnswer}
              </MathText>
            </View>
          </View>

          {/* Key Concept / Examiner's Tip */}
          <View style={styles.examinerTipBoxAcademic}>
            <View style={styles.examinerTipHeader}>
              <View style={styles.examinerTipIconContainerAcademic}>
                <Lightbulb size={16} color="#1A1A1A" strokeWidth={2.5} />
              </View>
              <Text style={styles.examinerTipLabelAcademic}>EXAMINER'S TIP</Text>
            </View>
            <MathText 
              fontSize={14} 
              color="#333333" 
              lineHeight={1.6}
            >
              {question.solution.explanation}
            </MathText>
          </View>
        </View>
      )}

      {/* Video Modal */}
      <Modal
        visible={showVideo}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={handleCloseVideo}
      >
        <SafeAreaView style={styles.videoModal}>
          {/* Modal Header */}
          <View style={styles.videoModalHeader}>
            <View>
              <Text style={styles.videoModalTitle}>Question {questionNumber} - Video Solution</Text>
              <Text style={styles.videoModalSubtitle}>WASSCE {question.year}</Text>
            </View>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={handleCloseVideo}
            >
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          {/* Video Player */}
          <View style={styles.videoPlayerContainer}>
            {videoError ? (
              <View style={styles.videoErrorContainer}>
                <Video size={64} color="#C53030" />
                <Text style={styles.videoErrorText}>Unable to load video</Text>
                <Text style={styles.videoErrorSubtext}>{videoError}</Text>
                <TouchableOpacity 
                  style={[styles.retryButton, { backgroundColor: '#1A1A1A' }]}
                  onPress={() => {
                    setVideoError(null);
                    setVideoLoading(true);
                  }}
                >
                  <RotateCcw size={18} color="#FFFFFF" />
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                <ExpoVideo
                  ref={videoRef}
                  source={{ uri: question.videoUrl }}
                  style={styles.videoElement}
                  resizeMode={ResizeMode.CONTAIN}
                  shouldPlay={false}
                  isLooping={false}
                  onPlaybackStatusUpdate={onPlaybackStatusUpdate}
                  useNativeControls={false}
                />
                
                {/* Loading Overlay */}
                {videoLoading && (
                  <View style={styles.videoLoadingOverlay}>
                    <ActivityIndicator size="large" color="#FFFFFF" />
                    <Text style={styles.videoLoadingText}>Loading video...</Text>
                  </View>
                )}

                {/* Custom Controls Overlay */}
                <TouchableOpacity 
                  style={styles.videoControlsOverlay}
                  onPress={handlePlayPause}
                  activeOpacity={1}
                >
                  {!videoLoading && (
                    <View style={styles.centerPlayButton}>
                      {isPlaying ? (
                        <Pause size={48} color="#FFFFFF" fill="#FFFFFF" />
                      ) : (
                        <Play size={48} color="#FFFFFF" fill="#FFFFFF" />
                      )}
                    </View>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Controls Bar */}
          {!videoError && (
            <View style={styles.videoControlsBar}>
              {/* Progress Bar */}
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { width: `${getProgress()}%`, backgroundColor: '#FFFFFF' }
                    ]} 
                  />
                </View>
                <View style={styles.timeDisplay}>
                  <Text style={styles.timeText}>
                    {videoStatus && 'positionMillis' in videoStatus 
                      ? formatTime(videoStatus.positionMillis) 
                      : '0:00'}
                  </Text>
                  <Text style={styles.timeText}>
                    {videoStatus && 'durationMillis' in videoStatus && videoStatus.durationMillis
                      ? formatTime(videoStatus.durationMillis) 
                      : question.videoDuration || '0:00'}
                  </Text>
                </View>
              </View>

              {/* Control Buttons */}
              <View style={styles.controlButtons}>
                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={handleRestart}
                >
                  <RotateCcw size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={() => handleSeek(false)}
                >
                  <SkipBack size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.playPauseButton, { backgroundColor: '#1A1A1A' }]}
                  onPress={handlePlayPause}
                >
                  {isPlaying ? (
                    <Pause size={28} color="#FFFFFF" fill="#FFFFFF" />
                  ) : (
                    <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
                  )}
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={() => handleSeek(true)}
                >
                  <SkipForward size={24} color="#FFFFFF" />
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.controlButton}
                  onPress={handleMute}
                >
                  {isMuted ? (
                    <VolumeX size={24} color="#FFFFFF" />
                  ) : (
                    <Volume2 size={24} color="#FFFFFF" />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default function TopicQuestionsScreen() {
  const { id, topicId } = useLocalSearchParams<{ id: string; topicId: string }>();
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<LocalQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [archivedQuestions, setArchivedQuestions] = useState<Set<string>>(new Set());
  const [showArchivedFilter, setShowArchivedFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showArchivedModal, setShowArchivedModal] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const swipeHintAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  // Animate swipe hint
  useEffect(() => {
    const animateHint = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(swipeHintAnim, {
            toValue: -8,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(swipeHintAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };
    animateHint();
  }, []);

  const subjectSlug = id as string;
  const colors = subjectColors[subjectSlug] || { color: '#22592d', backgroundColor: '#E8F5E9' };
  const topicName = getTopicName(topicId as string);

  // Storage key for archived questions
  const archiveStorageKey = `archived_questions_${topicId}`;

  // Load archived questions from AsyncStorage
  const loadArchivedQuestions = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem(archiveStorageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setArchivedQuestions(new Set(parsed));
      }
    } catch (error) {
      console.error('Error loading archived questions:', error);
    }
  }, [archiveStorageKey]);

  // Save archived questions to AsyncStorage
  const saveArchivedQuestions = useCallback(async (archived: Set<string>) => {
    try {
      await AsyncStorage.setItem(archiveStorageKey, JSON.stringify([...archived]));
    } catch (error) {
      console.error('Error saving archived questions:', error);
    }
  }, [archiveStorageKey]);

  // Toggle archive status for a question
  const handleToggleArchive = useCallback((questionId: string) => {
    setArchivedQuestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      saveArchivedQuestions(newSet);
      return newSet;
    });
  }, [saveArchivedQuestions]);

  // Load archived questions on mount
  useEffect(() => {
    loadArchivedQuestions();
  }, [loadArchivedQuestions]);

  // Load questions from shared data store
  const loadQuestions = useCallback(() => {
    console.log('Loading questions for topicId:', topicId);
    const questionsData = getQuestionsForTopic(topicId as string);
    console.log('Questions found:', questionsData.length, questionsData);
    // Map SharedQuestion to LocalQuestion format (they're identical structure except topicId)
    const mappedQuestions: LocalQuestion[] = questionsData.map(q => ({
      id: q.id,
      year: q.year,
      questionNumber: q.questionNumber,
      questionText: q.questionText,
      options: q.options,
      solution: {
        steps: q.solution.steps,
        finalAnswer: q.solution.finalAnswer,
        explanation: q.solution.explanation,
      },
      videoUrl: q.videoUrl,
      videoDuration: q.videoDuration,
      difficulty: q.difficulty,
      marks: q.marks,
    }));
    setQuestions(mappedQuestions);
    setLoading(false);
  }, [topicId]);

  useEffect(() => {
    console.log('TopicQuestionsScreen mounted, topicId:', topicId);
    // Load from database first, then from local store
    loadFromDatabase().then((result) => {
      console.log('Database load result:', result);
      loadQuestions();
    }).catch((err) => {
      console.error('Database load error:', err);
      loadQuestions();
    });
    
    // Listen for data changes from admin panel
    const unsubscribe = addDataChangeListener(() => {
      loadQuestions();
    });
    
    return () => unsubscribe();
  }, [loadQuestions]);

  // Filter out archived questions for main display
  const visibleQuestions = useMemo(() => {
    return questions.filter(q => !archivedQuestions.has(q.id));
  }, [questions, archivedQuestions]);

  // Reset current index when visible questions change
  useEffect(() => {
    if (currentQuestionIndex >= visibleQuestions.length && visibleQuestions.length > 0) {
      setCurrentQuestionIndex(visibleQuestions.length - 1);
    }
  }, [visibleQuestions.length, currentQuestionIndex]);

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      const newIndex = currentQuestionIndex - 1;
      setCurrentQuestionIndex(newIndex);
      flatListRef.current?.scrollToIndex({ index: newIndex, animated: true });
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < visibleQuestions.length - 1) {
      const newIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(newIndex);
      flatListRef.current?.scrollToIndex({ index: newIndex, animated: true });
    }
  };

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const contentHeight = height - 150; // Approximate item height
    const index = Math.round(offsetY / contentHeight);
    if (index >= 0 && index < visibleQuestions.length && index !== currentQuestionIndex) {
      setCurrentQuestionIndex(index);
    }
  };

  const handleDotPress = (index: number) => {
    setCurrentQuestionIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#1A1A1A', '#2D2D2D']}
          style={[styles.headerGradient, { paddingTop: insets.top + 8 }]}
        >
          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{topicName}</Text>
            <View style={{ width: 44 }} />
          </View>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1A1A1A" />
          <Text style={[styles.loadingText, { color: '#1A1A1A' }]}>Loading questions...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header - Academic Black & White */}
      <LinearGradient
        colors={['#1A1A1A', '#2D2D2D']}
        style={[styles.headerGradientFixed, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.headerNav}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle}>{topicName}</Text>
            <Text style={styles.headerSubtitle}>
              {archivedQuestions.size}/{questions.length} Completed
            </Text>
          </View>
          {/* Header Right Buttons */}
          <View style={styles.headerRightButtons}>
            {/* Archive Button */}
            <TouchableOpacity 
              style={[
                styles.headerIconButton,
                archivedQuestions.size > 0 && styles.headerIconButtonActive
              ]} 
              onPress={() => setShowArchivedModal(true)}
            >
              <Archive size={20} color="#FFFFFF" />
              {archivedQuestions.size > 0 && (
                <View style={styles.headerIconBadge}>
                  <Text style={styles.headerIconBadgeText}>{archivedQuestions.size}</Text>
                </View>
              )}
            </TouchableOpacity>
            {/* Question Bank Button */}
            <TouchableOpacity 
              style={styles.headerIconButton} 
              onPress={() => setShowDocumentModal(true)}
            >
              <FileText size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
        
        {/* Progress Indicator in Header */}
        <View style={styles.headerProgress}>
          <Text style={styles.headerProgressText}>
            Question {currentQuestionIndex + 1} of {questions.length}
          </Text>
          <View style={styles.headerProgressBar}>
            <View 
              style={[
                styles.headerProgressFill, 
                { width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }
              ]} 
            />
          </View>
        </View>
      </LinearGradient>

      {/* Swipeable Questions List */}
      {visibleQuestions.length > 0 ? (
        <FlatList
          ref={flatListRef}
          data={visibleQuestions}
          keyExtractor={(item) => item.id}
          pagingEnabled
          showsVerticalScrollIndicator={false}
          snapToAlignment="start"
          decelerationRate="fast"
          onMomentumScrollEnd={handleScrollEnd}
          getItemLayout={(_, index) => ({
            length: height - 150,
            offset: (height - 150) * index,
            index,
          })}
          renderItem={({ item, index }) => (
            <View style={[styles.questionPage, { height: height - 150 }]}>
              <ScrollView 
                style={styles.questionScrollView}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled
              >
                <QuestionCard
                  question={item}
                  color={colors.color}
                  backgroundColor={colors.backgroundColor}
                  questionNumber={index + 1}
                  isArchived={false}
                  onToggleArchive={handleToggleArchive}
                />
              </ScrollView>
              
              {/* Swipe Hint */}
              {index < visibleQuestions.length - 1 && (
                <Animated.View 
                  style={[
                    styles.swipeHint,
                    { transform: [{ translateY: swipeHintAnim }] }
                  ]}
                >
                  <ChevronUp size={20} color="#9CA3AF" />
                  <Text style={styles.swipeHintText}>Swipe up for next question</Text>
                </Animated.View>
              )}
              
              {/* Question Counter Badge */}
              <View style={[
                styles.questionCounterBadge, 
                { backgroundColor: '#1A1A1A' }
              ]}>
                <Text style={styles.questionCounterText}>{index + 1}/{visibleQuestions.length}</Text>
              </View>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <BookOpen size={64} color="#C7C7CC" />
          <Text style={styles.emptyText}>No questions available</Text>
        </View>
      )}

      {/* Bottom Navigation Dots */}
      <View style={[styles.bottomNavigation, { paddingBottom: insets.bottom + 8 }]}>
        {/* Archive Progress Summary */}
        <View style={styles.archiveProgressSummary}>
          <Archive size={14} color="#666666" />
          <Text style={styles.archiveProgressText}>
            {archivedQuestions.size} archived • {visibleQuestions.length} remaining
          </Text>
        </View>
        <View style={styles.progressDots}>
          {visibleQuestions.slice(0, Math.min(visibleQuestions.length, 10)).map((q, index) => (
            <TouchableOpacity
              key={q.id}
              onPress={() => handleDotPress(index)}
            >
              <View 
                style={[
                  styles.progressDot,
                  index === currentQuestionIndex && { backgroundColor: '#1A1A1A', width: 20 }
                ]}
              />
            </TouchableOpacity>
          ))}
          {visibleQuestions.length > 10 && (
            <Text style={styles.moreDots}>+{visibleQuestions.length - 10}</Text>
          )}
        </View>
      </View>

      {/* Document Modal */}
      <Modal
        visible={showDocumentModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDocumentModal(false)}
      >
        <SafeAreaView style={styles.documentModal}>
          <View style={styles.documentModalHeader}>
            <Text style={styles.documentModalTitle}>Question Bank</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowDocumentModal(false)}
            >
              <X size={24} color="#1A1A1A" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.documentModalContent}>
            <View style={styles.documentPreview}>
              <Text style={styles.documentPreviewTitle}>{topicName}</Text>
              <Text style={styles.documentPreviewSubtitle}>WASSCE Past Questions (2018-2023)</Text>
              
              <View style={styles.documentDivider} />
              
              {questions.map((q, index) => (
                <View key={q.id} style={styles.documentQuestion}>
                  <View style={styles.documentQuestionHeader}>
                    <Text style={styles.documentQuestionNum}>Question {index + 1}</Text>
                    <Text style={styles.documentQuestionYear}>{q.year} • {q.questionNumber}</Text>
                  </View>
                  <MathText 
                    fontSize={15} 
                    color="#1A1A1A" 
                    lineHeight={1.6}
                    style={styles.documentQuestionText}
                  >
                    {q.questionText}
                  </MathText>
                  <Text style={styles.documentQuestionMarks}>[{q.marks} marks]</Text>
                </View>
              ))}
            </View>
          </ScrollView>
          
          <View style={styles.documentModalFooter}>
            <TouchableOpacity style={[styles.downloadButton, { backgroundColor: '#1A1A1A' }]}>
              <Download size={20} color="#FFFFFF" />
              <Text style={styles.downloadButtonText}>Download PDF</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Archived Questions Modal */}
      <Modal
        visible={showArchivedModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowArchivedModal(false)}
      >
        <SafeAreaView style={styles.archivedModal}>
          <View style={styles.archivedModalHeader}>
            <View style={styles.archivedModalTitleContainer}>
              <Archive size={22} color="#1A1A1A" />
              <Text style={styles.archivedModalTitle}>Completed Questions</Text>
            </View>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowArchivedModal(false)}
            >
              <X size={24} color="#1A1A1A" />
            </TouchableOpacity>
          </View>
          
          {/* Summary Banner */}
          <View style={styles.archivedSummaryBanner}>
            <View style={styles.archivedSummaryLeft}>
              <CheckCircle size={20} color="#4CAF50" />
              <Text style={styles.archivedSummaryText}>
                {archivedQuestions.size} of {questions.length} questions completed
              </Text>
            </View>
            <View style={styles.archivedProgressMini}>
              <View 
                style={[
                  styles.archivedProgressMiniFill, 
                  { width: `${questions.length > 0 ? (archivedQuestions.size / questions.length) * 100 : 0}%` }
                ]} 
              />
            </View>
          </View>
          
          <ScrollView style={styles.archivedModalContent}>
            {questions.filter(q => archivedQuestions.has(q.id)).length > 0 ? (
              questions.filter(q => archivedQuestions.has(q.id)).map((q, index) => {
                const originalIndex = questions.findIndex(oq => oq.id === q.id);
                return (
                  <View key={q.id} style={styles.archivedQuestionCard}>
                    <View style={styles.archivedQuestionHeader}>
                      <View style={styles.archivedQuestionBadge}>
                        <Text style={styles.archivedQuestionBadgeText}>Q{originalIndex + 1}</Text>
                      </View>
                      <View style={styles.archivedQuestionMeta}>
                        <Text style={styles.archivedQuestionYear}>WASSCE {q.year}</Text>
                        <View style={styles.archivedQuestionDot} />
                        <Text style={styles.archivedQuestionMarks}>{q.marks} marks</Text>
                      </View>
                      <View style={styles.completedBadge}>
                        <CheckCircle size={14} color="#4CAF50" />
                        <Text style={styles.completedBadgeText}>Done</Text>
                      </View>
                    </View>
                    
                    <View style={styles.archivedQuestionBody}>
                      <MathText 
                        fontSize={14} 
                        color="#1A1A1A" 
                        lineHeight={1.5}
                      >
                        {q.questionText.length > 150 
                          ? q.questionText.substring(0, 150) + '...' 
                          : q.questionText}
                      </MathText>
                    </View>
                    
                    <View style={styles.archivedQuestionActions}>
                      <TouchableOpacity 
                        style={styles.archivedActionButton}
                        onPress={() => {
                          setShowArchivedModal(false);
                          const idx = questions.findIndex(oq => oq.id === q.id);
                          if (idx >= 0) {
                            setCurrentQuestionIndex(idx);
                            flatListRef.current?.scrollToIndex({ index: idx, animated: true });
                          }
                        }}
                        activeOpacity={0.7}
                      >
                        <Eye size={16} color="#1A1A1A" />
                        <Text style={styles.archivedActionText}>Review</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={[styles.archivedActionButton, styles.archivedActionButtonOutline]}
                        onPress={() => handleToggleArchive(q.id)}
                        activeOpacity={0.7}
                      >
                        <RotateCcw size={16} color="#666666" />
                        <Text style={[styles.archivedActionText, { color: '#666666' }]}>Unmark</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.archivedEmptyState}>
                <View style={styles.archivedEmptyIcon}>
                  <Archive size={48} color="#CCCCCC" />
                </View>
                <Text style={styles.archivedEmptyTitle}>No Completed Questions</Text>
                <Text style={styles.archivedEmptyText}>
                  Questions you mark as completed will appear here for easy review.
                </Text>
              </View>
            )}
          </ScrollView>
          
          {archivedQuestions.size > 0 && (
            <View style={styles.archivedModalFooter}>
              <TouchableOpacity 
                style={styles.clearAllButton}
                onPress={() => {
                  setArchivedQuestions(new Set());
                  saveArchivedQuestions(new Set());
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.clearAllButtonText}>Clear All Completed</Text>
              </TouchableOpacity>
            </View>
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA', // Light gray academic paper background
  },
  scrollView: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 12,
    paddingBottom: 24,
  },
  headerGradientFixed: {
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  headerIconButtonActive: {
    backgroundColor: 'rgba(34, 197, 94, 0.3)',
  },
  headerIconBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#22C55E',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  headerIconBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  headerTitleContainer: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  contentContainer: {
    padding: 20,
  },
  documentCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  documentCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  documentIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  documentSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  documentAction: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navigator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    gap: 16,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  navButtonDisabled: {
    backgroundColor: '#F2F2F7',
  },
  navIndicator: {
    paddingHorizontal: 20,
  },
  navText: {
    fontSize: 16,
  },
  navTextBold: {
    fontWeight: '700',
    fontSize: 20,
  },
  navTextLight: {
    color: '#8E8E93',
    fontWeight: '500',
  },
  // Academic Question Card - Clean Black & White
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  // Academic Header Bar
  academicHeaderBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  questionNumberContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  questionLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.2,
  },
  questionNumberLarge: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  academicHeaderRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  examYearBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
  },
  examYearText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  marksBadgeAcademic: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
  },
  marksTextAcademic: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.8,
  },
  // Difficulty Strip - Academic
  difficultyStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  difficultyIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  difficultyLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  // Question Body
  questionBody: {
    padding: 16,
    paddingTop: 14,
  },
  questionTextAcademic: {
    fontSize: 16,
    color: '#1A1A1A',
    lineHeight: 26,
    fontWeight: '500',
    letterSpacing: -0.2,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  // Academic Options
  optionsContainerAcademic: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 6,
  },
  optionItemAcademic: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    marginBottom: 2,
  },
  optionLetterAcademic: {
    width: 28,
    height: 28,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    backgroundColor: '#FFFFFF',
  },
  optionLetterTextAcademic: {
    fontSize: 14,
    fontWeight: '700',
  },
  optionTextAcademic: {
    flex: 1,
    fontSize: 15,
    color: '#1A1A1A',
    lineHeight: 24,
    fontWeight: '500',
    paddingTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  optionTextWrapper: {
    flex: 1,
    paddingTop: 2,
  },
  // Academic Divider
  academicDivider: {
    height: 1,
    backgroundColor: '#1A1A1A',
    marginHorizontal: 16,
    opacity: 0.2,
  },
  // Academic Action Buttons
  actionButtonsAcademic: {
    padding: 14,
    gap: 8,
  },
  academicButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  academicButtonPrimary: {
    // backgroundColor set dynamically
  },
  academicButtonDisabled: {
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  academicButtonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1A1A1A',
  },
  academicButtonOutlineBlack: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#1A1A1A',
  },
  academicButtonIcon: {
    width: 34,
    height: 34,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  academicButtonTextContainer: {
    flex: 1,
  },
  academicButtonTitle: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  academicButtonSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
    marginTop: 1,
  },
  academicButtonSubtitleDark: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  academicButtonArrow: {
    marginLeft: 8,
  },
  // Academic Solution Container - Black & White
  solutionContainerAcademic: {
    marginHorizontal: 0,
    marginTop: 0,
    marginBottom: 20,
    backgroundColor: '#FAFAFA',
    borderRadius: 0,
    borderWidth: 0,
    borderTopWidth: 1,
    borderTopColor: '#1A1A1A',
    overflow: 'hidden',
  },
  solutionHeaderAcademic: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    borderLeftWidth: 4,
  },
  solutionHeaderTextContainer: {
    marginLeft: 12,
  },
  solutionHeaderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: 0.6,
  },
  solutionHeaderSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748B',
    marginTop: 1,
  },
  // Academic Steps
  stepsSectionAcademic: {
    paddingVertical: 16,
    paddingHorizontal: 14,
  },
  stepItemAcademic: {
    flexDirection: 'row',
    width: '100%',
  },
  stepIndicator: {
    alignItems: 'center',
    marginRight: 14,
    flexShrink: 0,
  },
  stepNumberAcademic: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberTextAcademic: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepConnector: {
    width: 2,
    flex: 1,
    marginTop: 8,
    marginBottom: -8,
    minHeight: 20,
  },
  stepContentAcademic: {
    flex: 1,
    paddingBottom: 16,
    paddingRight: 4,
  },
  stepTextAcademic: {
    fontSize: 15,
    color: '#1A1A1A',
    lineHeight: 24,
    fontWeight: '500',
    flexWrap: 'wrap',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  // Academic Final Answer
  finalAnswerAcademic: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 12,
    marginBottom: 12,
    borderRadius: 2,
    borderWidth: 2,
    borderColor: '#1A1A1A',
    overflow: 'hidden',
  },
  finalAnswerStrip: {
    width: 5,
  },
  finalAnswerContent: {
    flex: 1,
    padding: 14,
  },
  finalAnswerLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  finalAnswerLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  finalAnswerTextAcademic: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    lineHeight: 28,
    flexWrap: 'wrap',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  // Examiner's Tip Box - Academic Black & White
  examinerTipBox: {
    marginHorizontal: 12,
    marginBottom: 14,
    backgroundColor: '#F5F5F5',
    borderRadius: 4,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  examinerTipBoxAcademic: {
    marginHorizontal: 12,
    marginBottom: 14,
    backgroundColor: '#F8F8F8',
    borderRadius: 2,
    padding: 16,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderLeftWidth: 4,
    borderLeftColor: '#1A1A1A',
  },
  examinerTipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  examinerTipIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 5,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  examinerTipIconContainerAcademic: {
    width: 26,
    height: 26,
    borderRadius: 4,
    backgroundColor: '#E8E8E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  examinerTipLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#0369A1',
    letterSpacing: 0.6,
  },
  examinerTipLabelAcademic: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 0.8,
    fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif',
  },
  examinerTipText: {
    fontSize: 14,
    color: '#333333',
    lineHeight: 22,
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  questionMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  yearBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  yearText: {
    fontSize: 13,
    fontWeight: '600',
  },
  questionNumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  questionNumText: {
    fontSize: 13,
    fontWeight: '600',
  },
  questionStats: {
    alignItems: 'flex-end',
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 6,
    marginBottom: 4,
  },
  difficultyDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  marksText: {
    fontSize: 13,
    fontWeight: '600',
  },
  questionTextContainer: {
    marginBottom: 16,
  },
  questionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  questionText: {
    fontSize: 17,
    color: '#1A1A1A',
    lineHeight: 28,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  optionsContainer: {
    marginBottom: 8,
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '700',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: '#374151',
    lineHeight: 22,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#F2F2F7',
    marginVertical: 16,
  },
  solutionSection: {
    marginBottom: 16,
  },
  solutionToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
  },
  solutionToggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  solutionToggleText: {
    fontSize: 16,
    fontWeight: '600',
  },
  solutionContent: {
    marginTop: 16,
  },
  stepsContainer: {
    marginBottom: 16,
  },
  stepsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 14,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepText: {
    flex: 1,
    fontSize: 15,
    color: '#333333',
    lineHeight: 22,
  },
  finalAnswerContainer: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
  },
  finalAnswerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  finalAnswerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  finalAnswerText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  explanationContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 16,
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  explanationText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 21,
  },
  videoSection: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  videoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  videoHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  videoTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  videoDuration: {
    fontSize: 13,
    color: '#8E8E93',
    fontWeight: '500',
  },
  videoPlayer: {
    height: 180,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    margin: 12,
    marginTop: 0,
    overflow: 'hidden',
  },
  videoOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  videoPlayText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  noVideoContainer: {
    height: 140,
    backgroundColor: '#F5F7FA',
    borderRadius: 12,
    margin: 12,
    marginTop: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  noVideoText: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 12,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D1D6',
  },
  videoModal: {
    flex: 1,
    backgroundColor: '#000000',
  },
  videoModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  videoModalTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  videoModalSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPlayerContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoElement: {
    width: '100%',
    height: '100%',
  },
  videoLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoLoadingText: {
    color: '#FFFFFF',
    fontSize: 14,
    marginTop: 12,
  },
  videoControlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerPlayButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoErrorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  videoErrorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginTop: 16,
  },
  videoErrorSubtext: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 20,
    gap: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  videoControlsBar: {
    backgroundColor: 'rgba(0,0,0,0.9)',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  timeDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playPauseButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoModalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: 'rgba(0,0,0,0.9)',
    gap: 16,
  },
  videoDifficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  videoDifficultyText: {
    fontSize: 13,
    fontWeight: '600',
  },
  videoMarksText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  videoModalContent: {
    flex: 1,
    padding: 20,
  },
  videoPlaceholder: {
    height: 220,
    backgroundColor: '#1A1A1A',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  videoPlaceholderText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 16,
  },
  videoPlaceholderSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 8,
  },
  videoInfo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
  },
  videoInfoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  videoInfoSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  documentModal: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  documentModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  documentModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  documentModalContent: {
    flex: 1,
    padding: 20,
  },
  documentPreview: {
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  documentPreviewTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 4,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  documentPreviewSubtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  documentDivider: {
    height: 2,
    backgroundColor: '#1A1A1A',
    marginVertical: 24,
  },
  documentQuestion: {
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  documentQuestionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  documentQuestionNum: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  documentQuestionYear: {
    fontSize: 13,
    color: '#666666',
  },
  documentQuestionText: {
    fontSize: 15,
    color: '#1A1A1A',
    lineHeight: 24,
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  documentQuestionMarks: {
    fontSize: 13,
    color: '#8E8E93',
    fontStyle: 'italic',
  },
  documentModalFooter: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
  },
  downloadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  // New swipe navigation styles
  headerProgress: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerProgressText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  headerProgressBar: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  headerProgressFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 2,
  },
  questionPage: {
    flex: 1,
    position: 'relative',
  },
  questionScrollView: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 48,
    paddingBottom: 60,
  },
  swipeHint: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  swipeHintText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  questionCounterBadge: {
    position: 'absolute',
    top: 12,
    right: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  questionCounterText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  bottomNavigation: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  moreDots: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
    textAlign: 'center',
  },
  // Question Number Badge - Modern pill design with icon
  questionNumberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  questionNumberText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  // Marks Badge
  marksBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 12,
  },
  // Action Buttons Container - Modern card-like layout
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: 8,
  },
  actionButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  actionButtonActive: {
    // Active state - gradient applied via LinearGradient
  },
  actionButtonDisabled: {
    backgroundColor: '#F3F4F6',
    shadowOpacity: 0.05,
  },
  actionButtonSecondary: {
    // Secondary button with border
  },
  actionButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
  },
  actionButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
    backgroundColor: '#F3F4F6',
  },
  actionButtonSecondaryInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 2,
    borderRadius: 16,
  },
  actionButtonIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonIconContainerDisabled: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonIconContainerSecondary: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonContent: {
    flex: 1,
  },
  actionButtonLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  actionButtonLabelDisabled: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  actionButtonLabelSecondary: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  actionButtonDuration: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  videoDurationBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
    marginLeft: 4,
  },
  // Solution Container - Premium card design
  solutionContainer: {
    marginTop: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  solutionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  solutionHeaderIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  solutionHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  stepsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  stepItemEnhanced: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  stepNumberEnhanced: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  stepNumberTextEnhanced: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  stepContent: {
    flex: 1,
    paddingTop: 4,
  },
  stepTextEnhanced: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 24,
    fontWeight: '500',
  },
  // Final Answer Box - Highlighted premium design
  finalAnswerBox: {
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    borderWidth: 2,
    overflow: 'hidden',
  },
  finalAnswerIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  // Concept Box - Premium info card
  conceptBox: {
    backgroundColor: '#FFFBEB',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  conceptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  conceptIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FEF3C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  conceptTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
  },
  conceptText: {
    fontSize: 14,
    color: '#78350F',
    lineHeight: 22,
    fontWeight: '500',
  },
  // Archive Button Styles
  archiveButtonContainer: {
    marginTop: 16,
    marginBottom: 4,
  },
  archiveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginTop: 16,
    marginBottom: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#1A1A1A',
    borderStyle: 'dashed',
  },
  archiveButtonActive: {
    backgroundColor: '#1A1A1A',
    borderStyle: 'solid',
  },
  archiveButtonIcon: {
    width: 36,
    height: 36,
    borderRadius: 4,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  archiveButtonIconActive: {
    backgroundColor: '#333333',
  },
  archiveButtonTextContainer: {
    flex: 1,
  },
  archiveButtonTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1A1A1A',
    letterSpacing: 0.6,
    fontFamily: Platform.OS === 'ios' ? 'Helvetica Neue' : 'sans-serif',
  },
  archiveButtonTitleActive: {
    color: '#FFFFFF',
  },
  archiveButtonSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
    marginTop: 2,
  },
  archiveButtonSubtitleActive: {
    color: 'rgba(255,255,255,0.7)',
  },
  archiveCheckmark: {
    marginLeft: 8,
  },
  // Archive Progress Summary
  archiveProgressSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    gap: 6,
  },
  archiveProgressText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  // Progress dot archived state
  progressDotArchived: {
    backgroundColor: '#4CAF50',
  },
  // Header progress row for archived button
  headerProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  // Archived Badge Button in Header
  archivedBadgeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  archivedBadgeButtonEmpty: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  archivedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Archived Modal Styles
  archivedModal: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  archivedModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  archivedModalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  archivedModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  archivedSummaryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  archivedSummaryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  archivedSummaryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
  },
  archivedProgressMini: {
    width: 80,
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  archivedProgressMiniFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 3,
  },
  archivedModalContent: {
    flex: 1,
    padding: 16,
  },
  archivedQuestionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    overflow: 'hidden',
  },
  archivedQuestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#F8F8F8',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  archivedQuestionBadge: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 12,
  },
  archivedQuestionBadgeText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  archivedQuestionMeta: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  archivedQuestionYear: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  archivedQuestionDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CCCCCC',
    marginHorizontal: 8,
  },
  archivedQuestionMarks: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666666',
  },
  completedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  completedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4CAF50',
  },
  archivedQuestionBody: {
    padding: 14,
  },
  archivedQuestionActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  archivedActionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1A1A1A',
    paddingVertical: 10,
    borderRadius: 4,
    gap: 6,
  },
  archivedActionButtonOutline: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  archivedActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  archivedEmptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  archivedEmptyIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  archivedEmptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 8,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  archivedEmptyText: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: 21,
  },
  archivedModalFooter: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  clearAllButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CC0000',
    paddingVertical: 14,
    borderRadius: 4,
    alignItems: 'center',
  },
  clearAllButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#CC0000',
  },
});
