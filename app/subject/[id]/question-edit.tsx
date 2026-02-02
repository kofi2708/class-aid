import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Modal,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  FileQuestion,
  Save,
  CheckCircle,
  PenTool,
  X,
  Calendar,
  Award,
  BookOpen,
  ChevronDown,
  Plus,
  Trash2,
  Video,
  Upload,
  Check,
  Play,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { uploadVideo } from '@/lib/upload';
import {
  supabase,
  pastQuestionsService,
  PastQuestion,
  QuestionOption,
  QuestionAnswer,
  QuestionVideo,
  SyllabusTopic,
  SyllabusYear,
} from '@/lib/supabase';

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
  dangerBg: '#FEE2E2',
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

// Question option interface
interface LocalOption {
  id?: string;
  letter: string;
  text: string;
  isCorrect: boolean;
}

// Local video interface
interface LocalVideo {
  id?: string;
  title: string;
  description: string;
  uri?: string; // For new uploads
  video_url?: string; // For existing videos
  isNew?: boolean;
}

export default function QuestionEditScreen() {
  const { id, questionId } = useLocalSearchParams<{ id: string; questionId?: string }>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);

  // Form state
  const [questionType, setQuestionType] = useState<'objective' | 'essay'>('objective');
  const [questionText, setQuestionText] = useState('');
  const [examYear, setExamYear] = useState<string | number>('');
  const [marks, setMarks] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedTopicInfo, setSelectedTopicInfo] = useState<{ year: string; term: string; topic: string } | null>(null);

  // Options (for objective)
  const [options, setOptions] = useState<LocalOption[]>([
    { letter: 'A', text: '', isCorrect: false },
    { letter: 'B', text: '', isCorrect: false },
    { letter: 'C', text: '', isCorrect: false },
    { letter: 'D', text: '', isCorrect: false },
  ]);

  // Answer
  const [answerText, setAnswerText] = useState('');
  const [explanation, setExplanation] = useState('');
  const [steps, setSteps] = useState('');

  // Video
  const [video, setVideo] = useState<LocalVideo | null>(null);

  // Topics data
  const [syllabusYears, setSyllabusYears] = useState<SyllabusYear[]>([]);
  const [showTopicPicker, setShowTopicPicker] = useState(false);

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const isEditing = !!questionId;

  // Load syllabus structure and existing question
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load syllabus years with terms and topics
        const { data: years } = await supabase
          .from('syllabus_years')
          .select(`
            *,
            terms:syllabus_terms(
              *,
              topics:syllabus_topics(*)
            )
          `)
          .eq('subject_slug', subjectSlug)
          .order('display_order');

        if (years) {
          setSyllabusYears(years);
        }

        // Load existing question if editing
        if (questionId) {
          const question = await pastQuestionsService.getQuestionById(questionId);
          if (question) {
            setQuestionType(question.question_type);
            setQuestionText(question.question_text);
            setExamYear(question.exam_year || '');
            setMarks(question.marks?.toString() || '');
            setSelectedTopicId(question.topic_id || null);

            // Set topic info
            if (question.year_name && question.term_name && question.topic_title) {
              setSelectedTopicInfo({
                year: question.year_name,
                term: question.term_name,
                topic: question.topic_title,
              });
            }

            // Load options
            if (question.options && question.options.length > 0) {
              const loadedOptions = question.options.map(opt => ({
                id: opt.id,
                letter: opt.option_letter,
                text: opt.option_text,
                isCorrect: opt.is_correct,
              }));
              setOptions(loadedOptions);
            }

            // Load answers
            if (question.answers && question.answers.length > 0) {
              const ans = question.answers[0];
              setAnswerText(ans.answer_text || '');
              setExplanation(ans.explanation || '');
              setSteps(ans.steps || '');
            }

            // Load video
            if (question.videos && question.videos.length > 0) {
              const vid = question.videos[0];
              setVideo({
                id: vid.id,
                title: vid.title || '',
                description: vid.description || '',
                video_url: vid.video_url,
              });
            }
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [subjectSlug, questionId]);

  // Handle option change
  const handleOptionChange = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    const newOptions = [...options];
    if (field === 'isCorrect') {
      // Clear other correct answers first
      newOptions.forEach(opt => opt.isCorrect = false);
      newOptions[index].isCorrect = value as boolean;
    } else {
      newOptions[index].text = value as string;
    }
    setOptions(newOptions);
  };

  // Show video source options
  const showVideoOptions = () => {
    Alert.alert(
      'Add Video',
      'Choose how to add a video explanation',
      [
        {
          text: 'Record New Video',
          onPress: recordVideo,
        },
        {
          text: 'Choose from Gallery',
          onPress: pickVideoFromGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  // Record video with camera (uses compression automatically)
  const recordVideo = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant camera access');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['videos'],
        allowsEditing: true,
        quality: 0.5,
        videoMaxDuration: 600, // Max 10 minutes
        videoQuality: ImagePicker.UIImagePickerControllerQualityType.Low, // Compressed!
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        console.log('📹 Recorded video:', {
          uri: asset.uri,
          duration: asset.duration,
          fileSize: asset.fileSize ? `${(asset.fileSize / 1024 / 1024).toFixed(2)}MB` : 'unknown',
        });

        setVideo({
          title: 'Video Explanation',
          description: '',
          uri: asset.uri,
          isNew: true,
        });
      }
    } catch (error) {
      console.error('Error recording video:', error);
      Alert.alert('Error', 'Failed to record video');
    }
  };

  // Pick video from gallery (no compression in Expo Go)
  const pickVideoFromGallery = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant access to your media library');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: true,
        quality: 0.5,
        videoMaxDuration: 600, // Max 10 minutes
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const fileSizeMB = asset.fileSize ? asset.fileSize / (1024 * 1024) : 0;
        
        // Warn about large gallery videos
        if (fileSizeMB > 50) {
          Alert.alert(
            'Large Video',
            `This video is ${fileSizeMB.toFixed(0)}MB. Gallery videos are uploaded as-is.\n\nFor smaller file sizes, use "Record New Video" instead which compresses automatically.`,
            [
              { text: 'Cancel', style: 'cancel' },
              { 
                text: 'Upload Anyway', 
                onPress: () => {
                  setVideo({
                    title: 'Video Explanation',
                    description: '',
                    uri: asset.uri,
                    isNew: true,
                  });
                }
              },
              {
                text: 'Record Instead',
                onPress: recordVideo,
              },
            ]
          );
          return;
        }

        console.log('📹 Selected video:', {
          uri: asset.uri,
          duration: asset.duration,
          fileSize: fileSizeMB ? `${fileSizeMB.toFixed(2)}MB` : 'unknown',
        });

        setVideo({
          title: 'Video Explanation',
          description: '',
          uri: asset.uri,
          isNew: true,
        });
      }
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to pick video');
    }
  };

  // Remove video
  const removeVideo = () => {
    setVideo(null);
  };

  // Select topic
  const handleSelectTopic = (topic: SyllabusTopic, yearName: string, termName: string) => {
    setSelectedTopicId(topic.id);
    setSelectedTopicInfo({
      year: yearName,
      term: termName,
      topic: topic.title,
    });
    setShowTopicPicker(false);
  };

  // Save question
  const handleSave = async () => {
    // Validation
    if (!questionText.trim()) {
      Alert.alert('Error', 'Please enter the question text');
      return;
    }

    if (!selectedTopicId) {
      Alert.alert('Error', 'Please select a topic');
      return;
    }

    if (questionType === 'objective') {
      const hasCorrect = options.some(opt => opt.isCorrect);
      if (!hasCorrect) {
        Alert.alert('Error', 'Please mark the correct answer for objective questions');
        return;
      }

      const emptyOptions = options.filter(opt => !opt.text.trim());
      if (emptyOptions.length > 0) {
        Alert.alert('Error', 'Please fill in all answer options');
        return;
      }
    }

    setSaving(true);

    try {
      let savedQuestionId: string;

      // Prepare question data
      const examYearValue = String(examYear || '').trim();
      const questionData = {
        subject_slug: subjectSlug,
        topic_id: selectedTopicId,
        question_type: questionType,
        question_text: questionText.trim(),
        exam_year: examYearValue ? parseInt(examYearValue) : undefined,
        marks: marks ? parseInt(marks) : undefined,
        difficulty_level: 'medium' as const,
      };

      if (isEditing && questionId) {
        // Update existing question
        await pastQuestionsService.updateQuestion(questionId, questionData);
        savedQuestionId = questionId;
      } else {
        // Create new question
        const newQuestion = await pastQuestionsService.createQuestion(questionData);
        savedQuestionId = newQuestion.id;
      }

      // Save options (for objective)
      if (questionType === 'objective') {
        // Delete existing options if editing
        if (isEditing) {
          for (const opt of options) {
            if (opt.id) {
              await pastQuestionsService.deleteOption(opt.id);
            }
          }
        }

        // Create new options
        for (let i = 0; i < options.length; i++) {
          await pastQuestionsService.createOption({
            question_id: savedQuestionId,
            option_letter: options[i].letter as 'A' | 'B' | 'C' | 'D' | 'E',
            option_text: options[i].text,
            is_correct: options[i].isCorrect,
          });
        }
      }

      // Save answer
      if (answerText.trim() || explanation.trim() || steps.trim()) {
        // Get existing answer IDs
        const existingQuestion = isEditing ? await pastQuestionsService.getQuestionById(savedQuestionId) : null;
        
        if (existingQuestion?.answers && existingQuestion.answers.length > 0) {
          // Update existing answer
          await pastQuestionsService.updateAnswer(existingQuestion.answers[0].id, {
            answer_text: answerText.trim() || undefined,
            explanation: explanation.trim() || undefined,
            steps: steps.trim() || undefined,
          });
        } else {
          // Create new answer
          await pastQuestionsService.createAnswer({
            question_id: savedQuestionId,
            answer_text: answerText.trim() || '',
            explanation: explanation.trim() || undefined,
            steps: steps.trim() || undefined,
          });
        }
      }

      // Handle video
      if (video?.isNew && video.uri) {
        setUploadingVideo(true);
        
        // Upload video to storage using base64 method (works with camera videos)
        // Returns videoUrl and thumbnailUrl
        const uploadResult = await uploadVideo(
          video.uri,
          savedQuestionId,
          { bucket: 'question-videos', maxVideoSizeMB: 100, generateThumbnail: true }
        );

        // Save video record with thumbnail
        await pastQuestionsService.createVideo({
          question_id: savedQuestionId,
          title: video.title || 'Video Explanation',
          description: video.description || null,
          video_url: uploadResult.videoUrl,
          thumbnail_url: uploadResult.thumbnailUrl,
        });

        setUploadingVideo(false);
      }

      Alert.alert(
        'Success',
        `Question ${isEditing ? 'updated' : 'created'} successfully!`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error saving question:', error);
      Alert.alert('Error', 'Failed to save question');
    } finally {
      setSaving(false);
      setUploadingVideo(false);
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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <LinearGradient colors={[THEME.slate, THEME.slateMid]} style={styles.header}>
            <View style={styles.headerNav}>
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: theme.primary }]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Save size={18} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Save</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.headerContent}>
              <View style={[styles.headerIcon, { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
                <FileQuestion size={28} color="#FFFFFF" strokeWidth={1.8} />
              </View>
              <Text style={styles.headerTitle}>
                {isEditing ? 'Edit Question' : 'New Question'}
              </Text>
            </View>
          </LinearGradient>

          {/* Form */}
          <View style={styles.formContainer}>
            {/* Question Type */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Question Type</Text>
              <View style={styles.typeSelector}>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    questionType === 'objective' && { backgroundColor: THEME.successBg, borderColor: THEME.success },
                  ]}
                  onPress={() => setQuestionType('objective')}
                >
                  <CheckCircle
                    size={20}
                    color={questionType === 'objective' ? THEME.success : THEME.textSecondary}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    questionType === 'objective' && { color: THEME.success },
                  ]}>
                    Objective
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    questionType === 'essay' && { backgroundColor: THEME.primaryBg, borderColor: THEME.primary },
                  ]}
                  onPress={() => setQuestionType('essay')}
                >
                  <PenTool
                    size={20}
                    color={questionType === 'essay' ? THEME.primary : THEME.textSecondary}
                  />
                  <Text style={[
                    styles.typeOptionText,
                    questionType === 'essay' && { color: THEME.primary },
                  ]}>
                    Essay
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Topic Selector */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Topic *</Text>
              <TouchableOpacity
                style={styles.topicSelector}
                onPress={() => setShowTopicPicker(true)}
              >
                <BookOpen size={18} color={THEME.textSecondary} />
                {selectedTopicInfo ? (
                  <View style={styles.selectedTopicInfo}>
                    <Text style={styles.selectedTopicText}>{selectedTopicInfo.topic}</Text>
                    <Text style={styles.selectedTopicPath}>
                      {selectedTopicInfo.year} • {selectedTopicInfo.term}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.topicPlaceholder}>Select a topic</Text>
                )}
                <ChevronDown size={18} color={THEME.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Question Text */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Question *</Text>
              <TextInput
                style={styles.textArea}
                value={questionText}
                onChangeText={setQuestionText}
                placeholder="Enter the question text..."
                placeholderTextColor={THEME.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Meta Info Row */}
            <View style={styles.metaRow}>
              <View style={styles.metaField}>
                <Text style={styles.metaLabel}>
                  <Calendar size={14} color={THEME.textSecondary} /> Exam Year
                </Text>
                <TextInput
                  style={styles.metaInput}
                  value={String(examYear || '')}
                  onChangeText={setExamYear}
                  placeholder="e.g., 2023"
                  placeholderTextColor={THEME.textSecondary}
                  keyboardType="number-pad"
                />
              </View>
              <View style={styles.metaField}>
                <Text style={styles.metaLabel}>
                  <Award size={14} color={THEME.textSecondary} /> Marks
                </Text>
                <TextInput
                  style={styles.metaInput}
                  value={marks}
                  onChangeText={setMarks}
                  placeholder="e.g., 5"
                  placeholderTextColor={THEME.textSecondary}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            {/* Options (Objective Only) */}
            {questionType === 'objective' && (
              <View style={styles.formSection}>
                <Text style={styles.sectionTitle}>Answer Options *</Text>
                <View style={styles.optionsList}>
                  {options.map((option, index) => (
                    <View key={option.letter} style={styles.optionItem}>
                      <TouchableOpacity
                        style={[
                          styles.optionCheck,
                          option.isCorrect && { backgroundColor: THEME.success },
                        ]}
                        onPress={() => handleOptionChange(index, 'isCorrect', !option.isCorrect)}
                      >
                        {option.isCorrect && <Check size={14} color="#FFFFFF" />}
                      </TouchableOpacity>
                      <View style={styles.optionLetter}>
                        <Text style={styles.optionLetterText}>{option.letter}</Text>
                      </View>
                      <TextInput
                        style={styles.optionInput}
                        value={option.text}
                        onChangeText={(text) => handleOptionChange(index, 'text', text)}
                        placeholder={`Option ${option.letter}`}
                        placeholderTextColor={THEME.textSecondary}
                      />
                    </View>
                  ))}
                </View>
                <Text style={styles.optionHint}>
                  Tap the circle to mark the correct answer
                </Text>
              </View>
            )}

            {/* Answer Section */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Written Answer</Text>
              <TextInput
                style={styles.textArea}
                value={answerText}
                onChangeText={setAnswerText}
                placeholder={questionType === 'objective' ? 'Explain why this is the correct answer...' : 'Enter the model answer...'}
                placeholderTextColor={THEME.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Explanation */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Explanation (Optional)</Text>
              <TextInput
                style={styles.textArea}
                value={explanation}
                onChangeText={setExplanation}
                placeholder="Add additional explanation or context..."
                placeholderTextColor={THEME.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Steps */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Step-by-Step Solution (Optional)</Text>
              <TextInput
                style={styles.textArea}
                value={steps}
                onChangeText={setSteps}
                placeholder="Enter steps separated by new lines..."
                placeholderTextColor={THEME.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Video Section */}
            <View style={styles.formSection}>
              <Text style={styles.sectionTitle}>Video Explanation (Optional)</Text>
              
              {video ? (
                <View style={styles.videoPreview}>
                  <View style={styles.videoIcon}>
                    <Play size={24} color={THEME.white} />
                  </View>
                  <View style={styles.videoInfo}>
                    <Text style={styles.videoTitle}>{video.title || 'Video Explanation'}</Text>
                    <Text style={styles.videoStatus}>
                      {video.isNew ? 'Ready to upload' : 'Uploaded'}
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.removeVideo} onPress={removeVideo}>
                    <Trash2 size={18} color={THEME.danger} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.uploadButton} onPress={showVideoOptions}>
                  <Upload size={20} color={theme.primary} />
                  <Text style={[styles.uploadButtonText, { color: theme.primary }]}>
                    Add Video Explanation
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Uploading Indicator */}
            {uploadingVideo && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="large" color={theme.primary} />
                <Text style={styles.uploadingText}>Uploading video...</Text>
              </View>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Topic Picker Modal */}
      <Modal
        visible={showTopicPicker}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Topic</Text>
            <TouchableOpacity onPress={() => setShowTopicPicker(false)}>
              <X size={24} color={THEME.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalContent}>
            {syllabusYears.map(year => (
              <View key={year.id} style={styles.yearSection}>
                <Text style={styles.yearTitle}>{year.name}</Text>
                {year.terms?.map(term => (
                  <View key={term.id} style={styles.termSection}>
                    <Text style={styles.termTitle}>{term.name}</Text>
                    {term.topics?.map(topic => (
                      <TouchableOpacity
                        key={topic.id}
                        style={[
                          styles.topicItem,
                          selectedTopicId === topic.id && { backgroundColor: theme.light },
                        ]}
                        onPress={() => handleSelectTopic(topic, year.name, term.name)}
                      >
                        <Text style={styles.topicItemText}>{topic.title}</Text>
                        {selectedTopicId === topic.id && (
                          <Check size={18} color={theme.primary} />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  formContainer: {
    padding: 16,
    marginTop: -12,
  },
  formSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
    marginBottom: 10,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  typeOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: THEME.border,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  topicSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  selectedTopicInfo: {
    flex: 1,
  },
  selectedTopicText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  selectedTopicPath: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  topicPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: THEME.textSecondary,
  },
  textArea: {
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 14,
    fontSize: 14,
    color: THEME.textPrimary,
    minHeight: 100,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  metaField: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 8,
  },
  metaInput: {
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 12,
    fontSize: 14,
    color: THEME.textPrimary,
  },
  optionsList: {
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: THEME.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetter: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: THEME.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLetterText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  optionInput: {
    flex: 1,
    backgroundColor: THEME.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: THEME.border,
    padding: 12,
    fontSize: 14,
    color: THEME.textPrimary,
  },
  optionHint: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  videoPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  videoIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: THEME.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoInfo: {
    flex: 1,
  },
  videoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
  },
  videoStatus: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  removeVideo: {
    padding: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 20,
    backgroundColor: THEME.white,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: THEME.border,
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  uploadingOverlay: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: THEME.white,
    borderRadius: 12,
    marginTop: 10,
  },
  uploadingText: {
    fontSize: 14,
    color: THEME.textSecondary,
    marginTop: 10,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: THEME.white,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  yearSection: {
    marginBottom: 20,
  },
  yearTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  termSection: {
    marginLeft: 10,
    marginBottom: 12,
  },
  termTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textSecondary,
    marginBottom: 8,
  },
  topicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    marginLeft: 10,
    borderRadius: 10,
    marginBottom: 4,
  },
  topicItemText: {
    fontSize: 14,
    color: THEME.textPrimary,
  },
});
