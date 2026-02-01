import React, { useState, useEffect } from 'react';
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
  Switch,
  Dimensions,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { 
  ArrowLeft, 
  Plus,
  BookOpen,
  FileText,
  ClipboardList,
  AlertTriangle,
  Search,
  Edit3,
  Trash2,
  X,
  Check,
  ChevronRight,
  ChevronDown,
  Save,
  FolderPlus,
  BookMarked,
  HelpCircle,
  Layers,
  Target,
  Clock,
  GraduationCap,
  Settings,
  Video,
  Hash,
  Star,
  Calendar,
  FileQuestion,
  ListOrdered,
  Copy,
  Upload,
  Link,
  Play,
  Film,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase, subjectsService } from '@/lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import { 
  getTopicsForSubject, 
  getQuestionsForTopic, 
  getAllTopics,
  getAllQuestions,
  addTopicToDb,
  updateTopicInDb,
  deleteTopicFromDb,
  addQuestionToDb,
  updateQuestionInDb,
  deleteQuestionFromDb,
  loadFromDatabase,
  Topic as SharedTopic,
  Question as SharedQuestion,
} from '@/lib/pastQuestionsData';

const { width } = Dimensions.get('window');

interface Subject {
  id: string;
  slug: string;
  name: string;
  short_name: string;
  description: string;
  color: string;
  background_color: string;
  icon_name: string;
  difficulty: string;
  is_active: boolean;
  display_order: number;
}

interface SyllabusYear {
  id: string;
  name: string;
  termsCount: number;
  topicsCount: number;
}

interface Topic {
  id: string;
  title: string;
  icon: string;
  questionsCount: number;
  yearsAvailable: string[];
  subjectSlug: string;
}

interface Question {
  id: string;
  topicId: string;
  year: string;
  questionNumber: string;
  questionText: string;
  solutionSteps: string[];
  finalAnswer: string;
  explanation: string;
  videoUrl: string;
  videoDuration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
}

interface Subtopic {
  id: string;
  title: string;
  explanation: string;
  tips?: string[];
  examples?: string[];
}

interface DifficultConcept {
  id: string;
  subjectSlug: string;
  topicTitle: string;
  icon: string;
  description: string;
  subtopics: Subtopic[];
  videoUrl?: string;
  relatedQuestionIds?: string[];
}

type ManagementSection = 'subjects' | 'syllabus' | 'past-questions' | 'difficult-concepts';

// Note: Topics and Questions data is now managed through the shared data store
// at @/lib/pastQuestionsData.ts

export default function SubjectsAdminScreen() {
  const [activeSection, setActiveSection] = useState<ManagementSection>('subjects');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubjectForPQ, setSelectedSubjectForPQ] = useState<string>('');
  const [selectedTopicForQ, setSelectedTopicForQ] = useState<string>('');
  const [pqViewMode, setPqViewMode] = useState<'topics' | 'questions'>('topics');
  
  // Modal states
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showConceptModal, setShowConceptModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [editingConcept, setEditingConcept] = useState<DifficultConcept | null>(null);
  
  // Difficult concepts state
  const [difficultConcepts, setDifficultConcepts] = useState<DifficultConcept[]>([]);
  const [selectedSubjectForDC, setSelectedSubjectForDC] = useState<string>('');
  
  // Form states
  const [subjectForm, setSubjectForm] = useState({
    name: '',
    short_name: '',
    slug: '',
    description: '',
    color: '#22592d',
    background_color: '#E8F5E9',
    icon_name: 'Calculator',
    difficulty: 'Core',
    is_active: true,
    display_order: 0,
  });

  const [topicForm, setTopicForm] = useState({
    id: '',
    title: '',
    icon: '',
    subjectSlug: '',
    yearsAvailable: ['2023', '2022', '2021', '2020'],
  });

  const [questionForm, setQuestionForm] = useState({
    topicId: '',
    year: '2023',
    questionNumber: '',
    questionText: '',
    solutionSteps: [''],
    finalAnswer: '',
    explanation: '',
    videoUrl: '',
    videoDuration: '',
    difficulty: 'Medium' as 'Easy' | 'Medium' | 'Hard',
    marks: 5,
  });

  const [conceptForm, setConceptForm] = useState({
    topicTitle: '',
    icon: '📚',
    description: '',
    subjectSlug: '',
    subtopics: [{ id: '', title: '', explanation: '', tips: [''], examples: [''] }] as Subtopic[],
    videoUrl: '',
  });

  // Video upload states
  const [videoInputMode, setVideoInputMode] = useState<'url' | 'upload'>('url');
  const [selectedVideo, setSelectedVideo] = useState<{
    uri: string;
    name: string;
    size: number;
    type: string;
  } | null>(null);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [cloudUploading, setCloudUploading] = useState(false);

  const [syllabusForm, setSyllabusForm] = useState({
    year: '',
    term: '',
    topicTitle: '',
    topicDescription: '',
    duration: '',
    objectives: [''],
  });

  useEffect(() => {
    fetchSubjects();
    // Load from database first, then update local state
    loadFromDatabase().then((result) => {
      console.log('Database load result:', result);
      if (result.success && (result.topicsCount > 0 || result.questionsCount > 0)) {
        console.log(`Loaded ${result.topicsCount} topics and ${result.questionsCount} questions from database`);
      } else if (!result.success) {
        console.warn('Database load failed:', result.error);
        Alert.alert(
          '⚠️ Database Connection Issue',
          'Could not load saved questions from database. Please ensure you have run the SQL migration in Supabase.\n\nError: ' + (result.error || 'Unknown'),
          [{ text: 'OK' }]
        );
      }
      loadAllTopicsAndQuestions();
    }).catch((err) => {
      console.error('Database load error:', err);
      // Fallback to in-memory data if DB fails
      loadAllTopicsAndQuestions();
    });
  }, []);

  const loadAllTopicsAndQuestions = () => {
    const allTopics = getAllTopics();
    // Map SharedTopic to local Topic type
    const mappedTopics: Topic[] = allTopics.map(t => ({
      id: t.id,
      title: t.title,
      icon: t.icon,
      questionsCount: t.questionsCount,
      yearsAvailable: t.yearsAvailable,
      subjectSlug: t.subjectSlug,
    }));
    setTopics(mappedTopics);
    
    const allQuestions = getAllQuestions();
    // Map SharedQuestion to local Question type
    const mappedQuestions: Question[] = allQuestions.map(q => ({
      id: q.id,
      topicId: q.topicId,
      year: q.year,
      questionNumber: q.questionNumber,
      questionText: q.questionText,
      solutionSteps: q.solution.steps,
      finalAnswer: q.solution.finalAnswer,
      explanation: q.solution.explanation,
      videoUrl: q.videoUrl,
      videoDuration: q.videoDuration,
      difficulty: q.difficulty,
      marks: q.marks,
    }));
    setQuestions(mappedQuestions);
  };

  // Load topics for selected subject
  useEffect(() => {
    if (selectedSubjectForPQ) {
      const subjectTopics = getTopicsForSubject(selectedSubjectForPQ);
      // Map SharedTopic to local Topic type
      const mappedTopics: Topic[] = subjectTopics.map(t => ({
        id: t.id,
        title: t.title,
        icon: t.icon,
        questionsCount: t.questionsCount,
        yearsAvailable: t.yearsAvailable,
        subjectSlug: t.subjectSlug,
      }));
      setTopics(mappedTopics);
    }
  }, [selectedSubjectForPQ]);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const data = await subjectsService.getAllSubjects();
      setSubjects(data || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      // Use fallback data
      setSubjects([
        { id: '1', slug: 'elective-mathematics', name: 'Elective Mathematics', short_name: 'E-Maths', description: 'Advanced mathematics for science students', color: '#22592d', background_color: '#E8F5E9', icon_name: 'Calculator', difficulty: 'Elective', is_active: true, display_order: 1 },
        { id: '2', slug: 'core-mathematics', name: 'Core Mathematics', short_name: 'C-Maths', description: 'Essential mathematics for all students', color: '#D4A012', background_color: '#FEF3C7', icon_name: 'Calculator', difficulty: 'Core', is_active: true, display_order: 2 },
        { id: '3', slug: 'integrated-science', name: 'Integrated Science', short_name: 'Int. Sci', description: 'Foundation science concepts', color: '#38A169', background_color: '#E8F5E9', icon_name: 'Atom', difficulty: 'Core', is_active: true, display_order: 3 },
        { id: '4', slug: 'elective-physics', name: 'Elective Physics', short_name: 'Physics', description: 'Advanced physics concepts', color: '#C53030', background_color: '#FEE2E2', icon_name: 'Zap', difficulty: 'Elective', is_active: true, display_order: 4 },
        { id: '5', slug: 'elective-chemistry', name: 'Elective Chemistry', short_name: 'Chemistry', description: 'Advanced chemistry concepts', color: '#AF52DE', background_color: '#F3E5F5', icon_name: 'FlaskConical', difficulty: 'Elective', is_active: true, display_order: 5 },
        { id: '6', slug: 'elective-biology', name: 'Elective Biology', short_name: 'Biology', description: 'Advanced biology concepts', color: '#32D74B', background_color: '#E8F5E9', icon_name: 'Dna', difficulty: 'Elective', is_active: true, display_order: 6 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSubject = async () => {
    if (!subjectForm.name.trim()) {
      Alert.alert('Error', 'Subject name is required');
      return;
    }

    try {
      const slug = subjectForm.slug || subjectForm.name.toLowerCase().replace(/\s+/g, '-');
      
      if (editingSubject) {
        // Update existing subject
        const { error } = await supabase
          .from('subjects')
          .update({
            name: subjectForm.name,
            short_name: subjectForm.short_name,
            slug,
            description: subjectForm.description,
            color: subjectForm.color,
            background_color: subjectForm.background_color,
            icon_name: subjectForm.icon_name,
            difficulty: subjectForm.difficulty,
            is_active: subjectForm.is_active,
            display_order: subjectForm.display_order,
          })
          .eq('id', editingSubject.id);

        if (error) throw error;
        Alert.alert('Success', 'Subject updated successfully');
      } else {
        // Create new subject
        const { error } = await supabase
          .from('subjects')
          .insert({
            name: subjectForm.name,
            short_name: subjectForm.short_name,
            slug,
            description: subjectForm.description,
            color: subjectForm.color,
            background_color: subjectForm.background_color,
            icon_name: subjectForm.icon_name,
            difficulty: subjectForm.difficulty,
            is_active: subjectForm.is_active,
            display_order: subjectForm.display_order,
          });

        if (error) throw error;
        Alert.alert('Success', 'Subject created successfully');
      }

      setShowSubjectModal(false);
      resetSubjectForm();
      fetchSubjects();
    } catch (error) {
      console.error('Error saving subject:', error);
      Alert.alert('Error', 'Failed to save subject. Please try again.');
    }
  };

  const handleDeleteSubject = (subject: Subject) => {
    Alert.alert(
      'Delete Subject',
      `Are you sure you want to delete "${subject.name}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('subjects')
                .delete()
                .eq('id', subject.id);

              if (error) throw error;
              Alert.alert('Success', 'Subject deleted successfully');
              fetchSubjects();
            } catch (error) {
              console.error('Error deleting subject:', error);
              Alert.alert('Error', 'Failed to delete subject');
            }
          },
        },
      ]
    );
  };

  const handleEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectForm({
      name: subject.name,
      short_name: subject.short_name,
      slug: subject.slug,
      description: subject.description,
      color: subject.color,
      background_color: subject.background_color,
      icon_name: subject.icon_name,
      difficulty: subject.difficulty,
      is_active: subject.is_active,
      display_order: subject.display_order,
    });
    setShowSubjectModal(true);
  };

  const resetSubjectForm = () => {
    setEditingSubject(null);
    setSubjectForm({
      name: '',
      short_name: '',
      slug: '',
      description: '',
      color: '#22592d',
      background_color: '#E8F5E9',
      icon_name: 'Calculator',
      difficulty: 'Core',
      is_active: true,
      display_order: 0,
    });
  };

  // Topic handlers
  const resetTopicForm = () => {
    setEditingTopic(null);
    setTopicForm({
      id: '',
      title: '',
      icon: '',
      subjectSlug: selectedSubjectForPQ || '',
      yearsAvailable: ['2023', '2022', '2021', '2020'],
    });
  };

  const handleAddTopic = () => {
    if (!selectedSubjectForPQ) {
      Alert.alert('Error', 'Please select a subject first');
      return;
    }
    resetTopicForm();
    setShowTopicModal(true);
  };

  const handleEditTopic = (topic: Topic) => {
    setEditingTopic(topic);
    setTopicForm({
      id: topic.id,
      title: topic.title,
      icon: topic.icon,
      subjectSlug: topic.subjectSlug,
      yearsAvailable: topic.yearsAvailable,
    });
    setShowTopicModal(true);
  };

  const handleSaveTopic = async () => {
    if (!topicForm.title.trim()) {
      Alert.alert('Error', 'Topic title is required');
      return;
    }
    if (!topicForm.icon.trim()) {
      Alert.alert('Error', 'Topic icon is required');
      return;
    }

    const newTopicId = editingTopic?.id || topicForm.title.toLowerCase().replace(/\s+/g, '-');
    const subjectSlug = topicForm.subjectSlug || selectedSubjectForPQ;
    
    const sharedTopic: SharedTopic = {
      id: newTopicId,
      title: topicForm.title,
      icon: topicForm.icon,
      questionsCount: editingTopic?.questionsCount || 0,
      yearsAvailable: topicForm.yearsAvailable,
      subjectSlug: subjectSlug,
    };

    try {
      if (editingTopic) {
        // Update in database and shared store
        await updateTopicInDb(editingTopic.id, sharedTopic);
        Alert.alert('✅ Topic Updated', `"${sharedTopic.title}" has been saved to the database.`);
      } else {
        // Add to database and shared store
        await addTopicToDb(sharedTopic);
        Alert.alert('✅ Topic Added', `"${sharedTopic.title}" has been saved to the database.`);
      }
    } catch (error) {
      console.error('Database save error:', error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      Alert.alert(
        '⚠️ Database Save Failed',
        `Topic saved locally but database sync failed.\n\nError: ${errorMsg}\n\nPlease ensure the database tables are created. Run the SQL migration in Supabase SQL Editor.`
      );
    }

    // Reload topics from shared store
    const updatedTopics = getTopicsForSubject(subjectSlug);
    const mappedTopics: Topic[] = updatedTopics.map(t => ({
      id: t.id,
      title: t.title,
      icon: t.icon,
      questionsCount: t.questionsCount,
      yearsAvailable: t.yearsAvailable,
      subjectSlug: t.subjectSlug,
    }));
    setTopics(mappedTopics);

    setShowTopicModal(false);
    resetTopicForm();
  };

  const handleDeleteTopic = (topic: Topic) => {
    Alert.alert(
      'Delete Topic',
      `Are you sure you want to delete "${topic.title}"? All associated questions will also be removed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete from database and shared store
              await deleteTopicFromDb(topic.id);
              Alert.alert('✅ Topic Deleted', `"${topic.title}" and all its questions have been removed.`);
            } catch (error) {
              console.error('Database delete error:', error);
              Alert.alert('⚠️ Deleted Locally', 'Topic deleted locally but database sync failed.');
            }
            
            // Reload topics from shared store
            if (selectedSubjectForPQ) {
              const updatedTopics = getTopicsForSubject(selectedSubjectForPQ);
              const mappedTopics: Topic[] = updatedTopics.map(t => ({
                id: t.id,
                title: t.title,
                icon: t.icon,
                questionsCount: t.questionsCount,
                yearsAvailable: t.yearsAvailable,
                subjectSlug: t.subjectSlug,
              }));
              setTopics(mappedTopics);
            }
            
            // Reload questions
            loadAllTopicsAndQuestions();
          },
        },
      ]
    );
  };

  // Question handlers
  const resetQuestionForm = () => {
    setEditingQuestion(null);
    setQuestionForm({
      topicId: selectedTopicForQ || '',
      year: '2023',
      questionNumber: '',
      questionText: '',
      solutionSteps: [''],
      finalAnswer: '',
      explanation: '',
      videoUrl: '',
      videoDuration: '',
      difficulty: 'Medium',
      marks: 5,
    });
    // Reset video upload states
    setVideoInputMode('url');
    setSelectedVideo(null);
    setUploadingVideo(false);
  };

  // Show video picker options
  const showVideoPickerOptions = () => {
    Alert.alert(
      'Select Video',
      'Choose where to pick your video from:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: '📂 Files', onPress: pickVideoFromFiles },
        { text: '🖼️ Gallery', onPress: pickVideoFromGallery },
      ]
    );
  };

  // Video picker function - using DocumentPicker for files
  const pickVideoFromFiles = async () => {
    try {
      console.log('Starting file video picker...');
      setUploadingVideo(true);
      
      // Use DocumentPicker which is more reliable for video files
      const result = await DocumentPicker.getDocumentAsync({
        type: ['video/*', 'video/mp4', 'video/quicktime', 'video/x-m4v'],
        copyToCacheDirectory: true,
      });

      console.log('Picker result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const video = result.assets[0];
        console.log('Selected video:', video);
        
        // Check file size (limit to 100MB)
        const fileSize = video.size || 0;
        if (fileSize > 100 * 1024 * 1024) {
          Alert.alert('File Too Large', 'Video file must be less than 100MB.');
          setUploadingVideo(false);
          return;
        }
        
        const fileName = video.name || 'video.mp4';

        setSelectedVideo({
          uri: video.uri,
          name: fileName,
          size: fileSize,
          type: video.mimeType || 'video/mp4',
        });

        // Use local URI as the video URL
        setQuestionForm(prev => ({ ...prev, videoUrl: video.uri }));
        
        Alert.alert('✅ Video Selected', `"${fileName}" has been selected successfully!`);
      } else {
        console.log('Video selection was canceled');
      }
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', `Failed to pick video: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setUploadingVideo(false);
    }
  };

  // Keep old function name as alias for backward compatibility
  const pickVideo = showVideoPickerOptions;

  // Alternative: Pick video using Image Picker (for camera roll access)
  const pickVideoFromGallery = async () => {
    try {
      console.log('Starting gallery video picker...');
      setUploadingVideo(true);
      
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      console.log('Permission result:', permissionResult);
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Please grant access to your media library to upload videos.');
        setUploadingVideo(false);
        return;
      }

      // Add a timeout to prevent endless loading
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Video picker timed out. Please try again.')), 60000);
      });

      const pickerPromise = ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
        quality: 1,
        videoMaxDuration: 600,
      });

      const result = await Promise.race([pickerPromise, timeoutPromise]) as ImagePicker.ImagePickerResult;

      console.log('Gallery picker result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const video = result.assets[0];
        
        let fileSize = 0;
        try {
          const fileInfo = await FileSystem.getInfoAsync(video.uri);
          if (fileInfo.exists && 'size' in fileInfo) {
            fileSize = fileInfo.size;
            if (fileSize > 100 * 1024 * 1024) {
              Alert.alert('File Too Large', 'Video file must be less than 100MB.');
              setUploadingVideo(false);
              return;
            }
          }
        } catch (e) {
          console.log('Could not get file size');
        }
        
        const fileName = video.fileName || video.uri.split('/').pop() || 'video.mp4';

        setSelectedVideo({
          uri: video.uri,
          name: fileName,
          size: fileSize,
          type: video.mimeType || 'video/mp4',
        });

        if (video.duration) {
          const totalSeconds = Math.floor(video.duration / 1000);
          const minutes = Math.floor(totalSeconds / 60);
          const seconds = totalSeconds % 60;
          setQuestionForm(prev => ({ 
            ...prev, 
            videoDuration: `${minutes}:${seconds.toString().padStart(2, '0')}` 
          }));
        }

        setQuestionForm(prev => ({ ...prev, videoUrl: video.uri }));
        Alert.alert('✅ Video Selected', `"${fileName}" has been selected successfully!`);
      }
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', `Failed to pick video: ${error instanceof Error ? error.message : 'Please try again.'}`);
    } finally {
      setUploadingVideo(false);
    }
  };

  // Remove selected video
  const removeSelectedVideo = () => {
    setSelectedVideo(null);
    setQuestionForm(prev => ({ ...prev, videoUrl: '', videoDuration: '' }));
  };

  // Upload selected video to Supabase Storage and set a public URL
  const uploadSelectedVideoToCloud = async () => {
    if (!selectedVideo) {
      Alert.alert('No Video', 'Please select a video to upload.');
      return;
    }

    try {
      setCloudUploading(true);
      console.log('Starting cloud upload for:', selectedVideo.name);
      console.log('Video URI:', selectedVideo.uri);

      const bucket = process.env.EXPO_PUBLIC_SUPABASE_VIDEO_BUCKET || 'question_videos';
      const topicId = questionForm.topicId || selectedTopicForQ || 'general';
      const timestamp = Date.now();
      const safeName = selectedVideo.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `past-questions/${topicId}/${timestamp}_${safeName}`;
      const contentType = selectedVideo.type || 'video/mp4';

      console.log('Upload path:', path, 'Bucket:', bucket);

      // Use FormData approach which works better in React Native
      const formData = new FormData();
      formData.append('file', {
        uri: selectedVideo.uri,
        name: safeName,
        type: contentType,
      } as any);

      // Get Supabase URL and key for direct upload
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseKey) {
        Alert.alert('❌ Configuration Error', 'Supabase URL or key not configured.');
        setCloudUploading(false);
        return;
      }

      console.log('Uploading to Supabase Storage via REST API...');
      
      const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${path}`;
      
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseKey}`,
          'x-upsert': 'true',
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Upload response error:', response.status, errorText);
        
        let errorMessage = 'Could not upload video.';
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.message || errorJson.error || errorMessage;
        } catch (e) {
          errorMessage = errorText || errorMessage;
        }
        
        Alert.alert(
          '❌ Upload Failed',
          `${errorMessage}\n\nPlease check:\n• Bucket "${bucket}" exists in Supabase Storage\n• Bucket is set to public\n• Check your network connection`,
          [{ text: 'OK', style: 'default' }]
        );
        setCloudUploading(false);
        return;
      }

      console.log('Upload successful!');
      
      // Get the public URL
      const publicUrl = `${supabaseUrl}/storage/v1/object/public/${bucket}/${path}`;
      console.log('Public URL:', publicUrl);
      
      setQuestionForm(prev => ({ ...prev, videoUrl: publicUrl }));
      Alert.alert(
        '✅ Upload Complete',
        `Video uploaded successfully!\n\nThe video URL has been attached to this question. When you save the question, users will be able to watch the video.`,
        [{ text: 'Great!', style: 'default' }]
      );
    } catch (err) {
      console.error('Upload exception:', err);
      Alert.alert(
        '❌ Upload Error',
        `${err instanceof Error ? err.message : 'Unknown error occurred during upload.'}\n\nPlease try again or use a URL instead.`,
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setCloudUploading(false);
    }
  };

  // Format file size for display
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleAddQuestion = () => {
    if (!selectedTopicForQ) {
      Alert.alert('Error', 'Please select a topic first');
      return;
    }
    resetQuestionForm();
    setShowQuestionModal(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setQuestionForm({
      topicId: question.topicId,
      year: question.year,
      questionNumber: question.questionNumber,
      questionText: question.questionText,
      solutionSteps: question.solutionSteps,
      finalAnswer: question.finalAnswer,
      explanation: question.explanation,
      videoUrl: question.videoUrl,
      videoDuration: question.videoDuration,
      difficulty: question.difficulty,
      marks: question.marks,
    });
    setShowQuestionModal(true);
  };

  const handleSaveQuestion = async () => {
    if (!questionForm.questionText.trim()) {
      Alert.alert('Error', 'Question text is required');
      return;
    }
    if (!questionForm.questionNumber.trim()) {
      Alert.alert('Error', 'Question number is required');
      return;
    }
    if (!questionForm.finalAnswer.trim()) {
      Alert.alert('Error', 'Final answer is required');
      return;
    }

    const topicId = questionForm.topicId || selectedTopicForQ;
    const questionId = editingQuestion?.id || `q${Date.now()}`;
    
    // Create shared question format
    const sharedQuestion: SharedQuestion = {
      id: questionId,
      topicId: topicId,
      year: questionForm.year,
      questionNumber: questionForm.questionNumber,
      questionText: questionForm.questionText,
      solution: {
        steps: questionForm.solutionSteps.filter(s => s.trim()),
        finalAnswer: questionForm.finalAnswer,
        explanation: questionForm.explanation,
      },
      videoUrl: questionForm.videoUrl,
      videoDuration: questionForm.videoDuration,
      difficulty: questionForm.difficulty,
      marks: questionForm.marks,
    };

    // Find topic title for display
    const topic = topics.find(t => t.id === topicId);
    const topicTitle = topic?.title || 'the selected topic';

    try {
      if (editingQuestion) {
        // Update in database and shared store
        await updateQuestionInDb(editingQuestion.id, sharedQuestion);
        Alert.alert(
          '✅ Question Updated',
          `"${sharedQuestion.questionNumber}" has been saved to the database.\n\nThe changes are now visible to users.`,
          [{ text: 'OK', style: 'default' }]
        );
      } else {
        // Add to database and shared store
        // Pass the subject slug so the topic is created with correct subject
        await addQuestionToDb(sharedQuestion, selectedSubjectForPQ || topic?.subjectSlug);
        Alert.alert(
          '✅ Question Added',
          `"${sharedQuestion.questionNumber}" has been saved to "${topicTitle}" in the database.\n\nUsers can now see this question in the Past Questions section.`,
          [{ text: 'OK', style: 'default' }]
        );
      }
    } catch (error) {
      console.error('Database save error:', error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      Alert.alert(
        '⚠️ Database Save Failed',
        `Question saved locally but database sync failed.\n\nError: ${errorMsg}\n\nPlease ensure the database tables are created. Run the SQL migration in Supabase SQL Editor.`,
        [{ text: 'OK', style: 'default' }]
      );
    }

    // Reload topics and questions from shared store
    loadAllTopicsAndQuestions();

    setShowQuestionModal(false);
    resetQuestionForm();
  };

  const handleDeleteQuestion = (question: Question) => {
    Alert.alert(
      'Delete Question',
      `Are you sure you want to delete "${question.questionNumber}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete from database and shared store
              await deleteQuestionFromDb(question.id);
              Alert.alert('✅ Question Deleted', `"${question.questionNumber}" has been removed from the database.`);
            } catch (error) {
              console.error('Database delete error:', error);
              Alert.alert('⚠️ Deleted Locally', 'Question deleted locally but database sync failed.');
            }
            
            // Reload topics and questions from shared store
            loadAllTopicsAndQuestions();
          },
        },
      ]
    );
  };

  const addSolutionStep = () => {
    setQuestionForm({
      ...questionForm,
      solutionSteps: [...questionForm.solutionSteps, ''],
    });
  };

  const removeSolutionStep = (index: number) => {
    setQuestionForm({
      ...questionForm,
      solutionSteps: questionForm.solutionSteps.filter((_, i) => i !== index),
    });
  };

  const updateSolutionStep = (index: number, value: string) => {
    const newSteps = [...questionForm.solutionSteps];
    newSteps[index] = value;
    setQuestionForm({ ...questionForm, solutionSteps: newSteps });
  };

  const filteredSubjects = subjects.filter(subject =>
    subject.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    subject.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const iconOptions = ['Calculator', 'Atom', 'FlaskConical', 'Microscope', 'Dna', 'Zap', 'BookOpen'];
  const colorOptions = [
    { color: '#22592d', bg: '#E8F5E9', name: 'Forest Green' },
    { color: '#D4A012', bg: '#FEF3C7', name: 'Gold' },
    { color: '#38A169', bg: '#E8F5E9', name: 'Success Green' },
    { color: '#C53030', bg: '#FEE2E2', name: 'Red' },
    { color: '#AF52DE', bg: '#F3E5F5', name: 'Purple' },
    { color: '#007AFF', bg: '#E3F2FD', name: 'Blue' },
  ];

  const renderSectionTab = (section: ManagementSection, icon: React.ComponentType<any>, label: string) => {
    const Icon = icon;
    const isActive = activeSection === section;
    return (
      <TouchableOpacity
        style={[styles.sectionTab, isActive && styles.sectionTabActive]}
        onPress={() => setActiveSection(section)}
      >
        <Icon size={18} color={isActive ? '#22592d' : '#8E8E93'} />
        <Text style={[styles.sectionTabText, isActive && styles.sectionTabTextActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSubjectsSection = () => (
    <View style={styles.sectionContent}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={18} color="#8E8E93" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search subjects..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#8E8E93"
        />
      </View>

      {/* Add Subject Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => {
          resetSubjectForm();
          setShowSubjectModal(true);
        }}
      >
        <Plus size={20} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Add New Subject</Text>
      </TouchableOpacity>

      {/* Subjects List */}
      {filteredSubjects.map((subject) => (
        <View key={subject.id} style={styles.itemCard}>
          <View style={[styles.itemColorIndicator, { backgroundColor: subject.color }]} />
          <View style={styles.itemContent}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemTitle}>{subject.name}</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: subject.is_active ? '#E8F5E9' : '#FEE2E2' }
              ]}>
                <Text style={[
                  styles.statusText,
                  { color: subject.is_active ? '#22592d' : '#C53030' }
                ]}>
                  {subject.is_active ? 'Active' : 'Inactive'}
                </Text>
              </View>
            </View>
            <Text style={styles.itemSubtitle}>{subject.slug}</Text>
            <Text style={styles.itemDescription} numberOfLines={2}>{subject.description}</Text>
            <View style={styles.itemMeta}>
              <View style={styles.metaBadge}>
                <Text style={styles.metaText}>{subject.difficulty}</Text>
              </View>
              <View style={styles.metaBadge}>
                <Text style={styles.metaText}>{subject.icon_name}</Text>
              </View>
            </View>
          </View>
          <View style={styles.itemActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleEditSubject(subject)}
            >
              <Edit3 size={18} color="#007AFF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleDeleteSubject(subject)}
            >
              <Trash2 size={18} color="#C53030" />
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {filteredSubjects.length === 0 && (
        <View style={styles.emptyState}>
          <BookOpen size={48} color="#D1D1D6" />
          <Text style={styles.emptyTitle}>No subjects found</Text>
          <Text style={styles.emptyText}>Add your first subject to get started</Text>
        </View>
      )}
    </View>
  );

  const renderSyllabusSection = () => (
    <View style={styles.sectionContent}>
      <View style={styles.infoCard}>
        <BookMarked size={24} color="#22592d" />
        <View style={styles.infoCardContent}>
          <Text style={styles.infoCardTitle}>Syllabus Management</Text>
          <Text style={styles.infoCardText}>
            The syllabus data is currently managed through the code. To add or modify syllabus content:
          </Text>
        </View>
      </View>

      <View style={styles.instructionCard}>
        <Text style={styles.instructionTitle}>📁 File Location</Text>
        <Text style={styles.instructionCode}>app/subject/[id]/syllabus.tsx</Text>
        
        <Text style={styles.instructionTitle}>📝 How to Add Topics</Text>
        <Text style={styles.instructionText}>
          1. Open the syllabus.tsx file{'\n'}
          2. Find the getSyllabusData function{'\n'}
          3. Add your subject slug and syllabus structure{'\n'}
          4. Follow the existing format for Years, Terms, and Topics
        </Text>

        <Text style={styles.instructionTitle}>🔧 Topic Structure</Text>
        <Text style={styles.instructionCode}>
          {`{
  id: 'topic-id',
  title: 'Topic Name',
  description: 'Topic description',
  duration: '3 weeks',
  objectives: ['Objective 1', 'Objective 2']
}`}
        </Text>
      </View>

      {/* Quick Add Button - Future Feature */}
      <TouchableOpacity
        style={[styles.addButton, styles.disabledButton]}
        disabled
      >
        <FolderPlus size={20} color="#8E8E93" />
        <Text style={[styles.addButtonText, { color: '#8E8E93' }]}>
          Quick Add Syllabus (Coming Soon)
        </Text>
      </TouchableOpacity>

      {/* Subject Syllabus Overview */}
      <Text style={styles.subsectionTitle}>Subject Syllabus Status</Text>
      {subjects.map((subject) => (
        <TouchableOpacity
          key={subject.id}
          style={styles.syllabusOverviewCard}
          onPress={() => router.push(`/subject/${subject.slug}/syllabus` as any)}
        >
          <View style={[styles.syllabusIndicator, { backgroundColor: subject.color }]} />
          <View style={styles.syllabusInfo}>
            <Text style={styles.syllabusSubjectName}>{subject.name}</Text>
            <Text style={styles.syllabusStatus}>Tap to view syllabus</Text>
          </View>
          <ChevronRight size={20} color="#8E8E93" />
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPastQuestionsSection = () => {
    const filteredTopics = topics.filter(t => 
      !selectedSubjectForPQ || t.subjectSlug === selectedSubjectForPQ
    ).filter(t =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredQuestions = questions.filter(q =>
      !selectedTopicForQ || q.topicId === selectedTopicForQ
    ).filter(q =>
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.questionNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
      <View style={styles.sectionContent}>
        {/* Info Card */}
        <View style={styles.infoCard}>
          <ClipboardList size={24} color="#D4A012" />
          <View style={styles.infoCardContent}>
            <Text style={styles.infoCardTitle}>Past Questions Management</Text>
            <Text style={styles.infoCardText}>
              Manage topics and questions for WASSCE past examinations.
            </Text>
          </View>
        </View>

        {/* View Mode Toggle */}
        <View style={styles.viewModeContainer}>
          <TouchableOpacity
            style={[styles.viewModeButton, pqViewMode === 'topics' && styles.viewModeButtonActive]}
            onPress={() => {
              setPqViewMode('topics');
              setSelectedTopicForQ('');
            }}
          >
            <Layers size={16} color={pqViewMode === 'topics' ? '#FFFFFF' : '#8E8E93'} />
            <Text style={[styles.viewModeText, pqViewMode === 'topics' && styles.viewModeTextActive]}>
              Topics
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewModeButton, pqViewMode === 'questions' && styles.viewModeButtonActive]}
            onPress={() => setPqViewMode('questions')}
          >
            <FileQuestion size={16} color={pqViewMode === 'questions' ? '#FFFFFF' : '#8E8E93'} />
            <Text style={[styles.viewModeText, pqViewMode === 'questions' && styles.viewModeTextActive]}>
              Questions
            </Text>
          </TouchableOpacity>
        </View>

        {/* Subject Selector */}
        <View style={styles.selectorContainer}>
          <Text style={styles.selectorLabel}>Select Subject:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.selectorChips}>
              <TouchableOpacity
                style={[styles.selectorChip, !selectedSubjectForPQ && styles.selectorChipActive]}
                onPress={() => setSelectedSubjectForPQ('')}
              >
                <Text style={[styles.selectorChipText, !selectedSubjectForPQ && styles.selectorChipTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              {subjects.map((subject) => (
                <TouchableOpacity
                  key={subject.id}
                  style={[
                    styles.selectorChip,
                    selectedSubjectForPQ === subject.slug && styles.selectorChipActive,
                    { borderColor: subject.color }
                  ]}
                  onPress={() => setSelectedSubjectForPQ(subject.slug)}
                >
                  <View style={[styles.selectorChipDot, { backgroundColor: subject.color }]} />
                  <Text style={[
                    styles.selectorChipText,
                    selectedSubjectForPQ === subject.slug && styles.selectorChipTextActive
                  ]}>
                    {subject.short_name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Topics View */}
        {pqViewMode === 'topics' && (
          <>
            {/* Search */}
            <View style={styles.searchContainer}>
              <Search size={18} color="#8E8E93" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search topics..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#8E8E93"
              />
            </View>

            {/* Add Topic Button */}
            <TouchableOpacity
              style={[styles.addButton, !selectedSubjectForPQ && styles.disabledButton]}
              onPress={handleAddTopic}
              disabled={!selectedSubjectForPQ}
            >
              <Plus size={20} color={selectedSubjectForPQ ? '#FFFFFF' : '#8E8E93'} />
              <Text style={[styles.addButtonText, !selectedSubjectForPQ && { color: '#8E8E93' }]}>
                {selectedSubjectForPQ ? 'Add New Topic' : 'Select a Subject First'}
              </Text>
            </TouchableOpacity>

            {/* Topics List */}
            <Text style={styles.subsectionTitle}>
              Topics ({filteredTopics.length})
            </Text>
            
            {filteredTopics.length === 0 ? (
              <View style={styles.emptyState}>
                <Layers size={48} color="#C7C7CC" />
                <Text style={styles.emptyTitle}>No Topics Found</Text>
                <Text style={styles.emptyText}>
                  {selectedSubjectForPQ ? 'Add your first topic for this subject' : 'Select a subject to view topics'}
                </Text>
              </View>
            ) : (
              filteredTopics.map((topic) => {
                const subject = subjects.find(s => s.slug === topic.subjectSlug);
                return (
                  <View key={topic.id} style={styles.itemCard}>
                    <View style={[styles.itemColorIndicator, { backgroundColor: subject?.color || '#22592d' }]} />
                    <View style={styles.itemContent}>
                      <View style={styles.itemHeader}>
                        <View style={styles.topicTitleRow}>
                          <View style={[styles.topicIconBadge, { backgroundColor: subject?.background_color || '#E8F5E9' }]}>
                            <Text style={[styles.topicIconText, { color: subject?.color || '#22592d' }]}>
                              {topic.icon}
                            </Text>
                          </View>
                          <Text style={styles.itemTitle}>{topic.title}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: '#E3F2FD' }]}>
                          <Text style={[styles.statusText, { color: '#1976D2' }]}>
                            {topic.questionsCount} Q
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.itemSubtitle}>{subject?.name || 'Unknown Subject'}</Text>
                      <View style={styles.itemMeta}>
                        <View style={styles.metaBadge}>
                          <Text style={styles.metaText}>
                            Years: {topic.yearsAvailable.slice(0, 3).join(', ')}
                            {topic.yearsAvailable.length > 3 && '...'}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={styles.itemActions}>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleEditTopic(topic)}
                      >
                        <Edit3 size={16} color="#007AFF" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#FEE2E2' }]}
                        onPress={() => handleDeleteTopic(topic)}
                      >
                        <Trash2 size={16} color="#C53030" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#E8F5E9' }]}
                        onPress={() => {
                          setSelectedTopicForQ(topic.id);
                          setPqViewMode('questions');
                        }}
                      >
                        <ChevronRight size={16} color="#22592d" />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </>
        )}

        {/* Questions View */}
        {pqViewMode === 'questions' && (
          <>
            {/* Topic Selector */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Select Topic:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.selectorChips}>
                  <TouchableOpacity
                    style={[styles.selectorChip, !selectedTopicForQ && styles.selectorChipActive]}
                    onPress={() => setSelectedTopicForQ('')}
                  >
                    <Text style={[styles.selectorChipText, !selectedTopicForQ && styles.selectorChipTextActive]}>
                      All Topics
                    </Text>
                  </TouchableOpacity>
                  {filteredTopics.map((topic) => (
                    <TouchableOpacity
                      key={topic.id}
                      style={[
                        styles.selectorChip,
                        selectedTopicForQ === topic.id && styles.selectorChipActive
                      ]}
                      onPress={() => setSelectedTopicForQ(topic.id)}
                    >
                      <Text style={styles.topicChipIcon}>{topic.icon}</Text>
                      <Text style={[
                        styles.selectorChipText,
                        selectedTopicForQ === topic.id && styles.selectorChipTextActive
                      ]}>
                        {topic.title.length > 15 ? topic.title.substring(0, 15) + '...' : topic.title}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
              <Search size={18} color="#8E8E93" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search questions..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#8E8E93"
              />
            </View>

            {/* Add Question Button */}
            <TouchableOpacity
              style={[styles.addButton, !selectedTopicForQ && styles.disabledButton]}
              onPress={handleAddQuestion}
              disabled={!selectedTopicForQ}
            >
              <Plus size={20} color={selectedTopicForQ ? '#FFFFFF' : '#8E8E93'} />
              <Text style={[styles.addButtonText, !selectedTopicForQ && { color: '#8E8E93' }]}>
                {selectedTopicForQ ? 'Add New Question' : 'Select a Topic First'}
              </Text>
            </TouchableOpacity>

            {/* Questions List */}
            <Text style={styles.subsectionTitle}>
              Questions ({filteredQuestions.length})
            </Text>

            {filteredQuestions.length === 0 ? (
              <View style={styles.emptyState}>
                <FileQuestion size={48} color="#C7C7CC" />
                <Text style={styles.emptyTitle}>No Questions Found</Text>
                <Text style={styles.emptyText}>
                  {selectedTopicForQ ? 'Add your first question for this topic' : 'Select a topic to view questions'}
                </Text>
              </View>
            ) : (
              filteredQuestions.map((question) => {
                const topic = topics.find(t => t.id === question.topicId);
                const subject = subjects.find(s => s.slug === topic?.subjectSlug);
                const difficultyColors = {
                  'Easy': { bg: '#E8F5E9', text: '#2E7D32' },
                  'Medium': { bg: '#FFF3E0', text: '#E65100' },
                  'Hard': { bg: '#FFEBEE', text: '#C62828' },
                };
                const diffColor = difficultyColors[question.difficulty];

                return (
                  <View key={question.id} style={styles.questionCard}>
                    <View style={styles.questionHeader}>
                      <View style={styles.questionMeta}>
                        <View style={[styles.yearBadge, { backgroundColor: '#E3F2FD' }]}>
                          <Calendar size={12} color="#1976D2" />
                          <Text style={styles.yearText}>{question.year}</Text>
                        </View>
                        <View style={styles.questionNumBadge}>
                          <Hash size={12} color="#666666" />
                          <Text style={styles.questionNumText}>{question.questionNumber}</Text>
                        </View>
                        <View style={[styles.difficultyBadge, { backgroundColor: diffColor.bg }]}>
                          <Text style={[styles.difficultyText, { color: diffColor.text }]}>
                            {question.difficulty}
                          </Text>
                        </View>
                        <View style={styles.marksBadge}>
                          <Star size={12} color="#D4A012" />
                          <Text style={styles.marksText}>{question.marks} marks</Text>
                        </View>
                      </View>
                      <View style={styles.questionActions}>
                        <TouchableOpacity
                          style={styles.smallActionButton}
                          onPress={() => handleEditQuestion(question)}
                        >
                          <Edit3 size={14} color="#007AFF" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.smallActionButton, { backgroundColor: '#FEE2E2' }]}
                          onPress={() => handleDeleteQuestion(question)}
                        >
                          <Trash2 size={14} color="#C53030" />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <Text style={styles.questionText} numberOfLines={3}>
                      {question.questionText}
                    </Text>
                    <View style={styles.questionFooter}>
                      <Text style={styles.topicLabel}>{topic?.title || 'Unknown Topic'}</Text>
                      {question.videoUrl && (
                        <View style={styles.videoIndicator}>
                          <Video size={12} color="#22592d" />
                          <Text style={styles.videoDuration}>{question.videoDuration}</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.answerPreview}>
                      <Text style={styles.answerLabel}>Answer:</Text>
                      <Text style={styles.answerText} numberOfLines={1}>
                        {question.finalAnswer}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </>
        )}
      </View>
    );
  };

  const renderDifficultConceptsSection = () => {
    const filteredConcepts = difficultConcepts.filter(c => 
      selectedSubjectForDC ? c.subjectSlug === selectedSubjectForDC : true
    );

    const handleAddConcept = () => {
      setEditingConcept(null);
      setConceptForm({
        topicTitle: '',
        icon: '📚',
        description: '',
        subjectSlug: selectedSubjectForDC || '',
        subtopics: [{ id: `st-${Date.now()}`, title: '', explanation: '', tips: [''], examples: [''] }],
        videoUrl: '',
      });
      setShowConceptModal(true);
    };

    const handleEditConcept = (concept: DifficultConcept) => {
      setEditingConcept(concept);
      setConceptForm({
        topicTitle: concept.topicTitle,
        icon: concept.icon,
        description: concept.description,
        subjectSlug: concept.subjectSlug,
        subtopics: concept.subtopics.length > 0 ? concept.subtopics : [{ id: `st-${Date.now()}`, title: '', explanation: '', tips: [''], examples: [''] }],
        videoUrl: concept.videoUrl || '',
      });
      setShowConceptModal(true);
    };

    const handleDeleteConcept = (concept: DifficultConcept) => {
      Alert.alert(
        'Delete Concept',
        `Are you sure you want to delete "${concept.topicTitle}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => {
              setDifficultConcepts(prev => prev.filter(c => c.id !== concept.id));
            },
          },
        ]
      );
    };

    const addSubtopic = () => {
      setConceptForm(prev => ({
        ...prev,
        subtopics: [...prev.subtopics, { id: `st-${Date.now()}`, title: '', explanation: '', tips: [''], examples: [''] }],
      }));
    };

    const removeSubtopic = (index: number) => {
      if (conceptForm.subtopics.length > 1) {
        setConceptForm(prev => ({
          ...prev,
          subtopics: prev.subtopics.filter((_, i) => i !== index),
        }));
      }
    };

    const updateSubtopic = (index: number, field: keyof Subtopic, value: any) => {
      setConceptForm(prev => ({
        ...prev,
        subtopics: prev.subtopics.map((st, i) => 
          i === index ? { ...st, [field]: value } : st
        ),
      }));
    };

    const addTipToSubtopic = (subtopicIndex: number) => {
      setConceptForm(prev => ({
        ...prev,
        subtopics: prev.subtopics.map((st, i) => 
          i === subtopicIndex ? { ...st, tips: [...(st.tips || []), ''] } : st
        ),
      }));
    };

    const updateTipInSubtopic = (subtopicIndex: number, tipIndex: number, value: string) => {
      setConceptForm(prev => ({
        ...prev,
        subtopics: prev.subtopics.map((st, i) => 
          i === subtopicIndex ? { 
            ...st, 
            tips: (st.tips || []).map((t, ti) => ti === tipIndex ? value : t) 
          } : st
        ),
      }));
    };

    const removeTipFromSubtopic = (subtopicIndex: number, tipIndex: number) => {
      setConceptForm(prev => ({
        ...prev,
        subtopics: prev.subtopics.map((st, i) => 
          i === subtopicIndex ? { 
            ...st, 
            tips: (st.tips || []).filter((_, ti) => ti !== tipIndex) 
          } : st
        ),
      }));
    };

    const handleSaveConcept = () => {
      if (!conceptForm.topicTitle.trim() || !conceptForm.subjectSlug) {
        Alert.alert('Error', 'Please fill in the topic title and select a subject.');
        return;
      }

      const validSubtopics = conceptForm.subtopics.filter(st => st.title.trim() && st.explanation.trim());
      if (validSubtopics.length === 0) {
        Alert.alert('Error', 'Please add at least one subtopic with title and explanation.');
        return;
      }

      const conceptData: DifficultConcept = {
        id: editingConcept?.id || `dc-${Date.now()}`,
        subjectSlug: conceptForm.subjectSlug,
        topicTitle: conceptForm.topicTitle,
        icon: conceptForm.icon,
        description: conceptForm.description,
        subtopics: validSubtopics.map(st => ({
          ...st,
          id: st.id || `st-${Date.now()}-${Math.random()}`,
          tips: (st.tips || []).filter(t => t.trim()),
          examples: (st.examples || []).filter(e => e.trim()),
        })),
        videoUrl: conceptForm.videoUrl || undefined,
      };

      if (editingConcept) {
        setDifficultConcepts(prev => prev.map(c => c.id === editingConcept.id ? conceptData : c));
      } else {
        setDifficultConcepts(prev => [...prev, conceptData]);
      }

      setShowConceptModal(false);
      Alert.alert('Success', `Concept ${editingConcept ? 'updated' : 'added'} successfully!`);
    };

    return (
      <View style={styles.sectionContent}>
        <View style={styles.infoCard}>
          <AlertTriangle size={24} color="#C53030" />
          <View style={styles.infoCardContent}>
            <Text style={styles.infoCardTitle}>Difficult Concepts</Text>
            <Text style={styles.infoCardText}>
              Manage challenging topics with detailed subtopics and explanations.
            </Text>
          </View>
        </View>

        {/* Subject Selector */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Filter by Subject:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectChips}>
            <TouchableOpacity
              style={[styles.subjectChip, !selectedSubjectForDC && styles.subjectChipActive]}
              onPress={() => setSelectedSubjectForDC('')}
            >
              <Text style={[styles.subjectChipText, !selectedSubjectForDC && styles.subjectChipTextActive]}>All</Text>
            </TouchableOpacity>
            {subjects.map(subject => (
              <TouchableOpacity
                key={subject.id}
                style={[styles.subjectChip, selectedSubjectForDC === subject.slug && styles.subjectChipActive]}
                onPress={() => setSelectedSubjectForDC(subject.slug)}
              >
                <Text style={[styles.subjectChipText, selectedSubjectForDC === subject.slug && styles.subjectChipTextActive]}>
                  {subject.short_name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Add Concept Button */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={handleAddConcept}
        >
          <Plus size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Difficult Concept</Text>
        </TouchableOpacity>

        {/* Concepts List */}
        {filteredConcepts.length === 0 ? (
          <View style={styles.emptyState}>
            <AlertTriangle size={48} color="#C7C7CC" />
            <Text style={styles.emptyStateText}>No difficult concepts added yet</Text>
            <Text style={styles.emptyStateSubtext}>
              Add topics that students commonly struggle with
            </Text>
          </View>
        ) : (
          filteredConcepts.map(concept => {
            const subject = subjects.find(s => s.slug === concept.subjectSlug);
            return (
              <View key={concept.id} style={styles.conceptCard}>
                <View style={styles.conceptHeader}>
                  <View style={styles.conceptTitleRow}>
                    <Text style={styles.conceptIcon}>{concept.icon}</Text>
                    <View style={styles.conceptTitleContainer}>
                      <Text style={styles.conceptTitle}>{concept.topicTitle}</Text>
                      <Text style={styles.conceptSubject}>{subject?.short_name || concept.subjectSlug}</Text>
                    </View>
                  </View>
                  <View style={styles.conceptActions}>
                    <TouchableOpacity
                      style={[styles.smallActionButton, { backgroundColor: '#E3F2FD' }]}
                      onPress={() => handleEditConcept(concept)}
                    >
                      <Edit3 size={14} color="#1976D2" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.smallActionButton, { backgroundColor: '#FEE2E2' }]}
                      onPress={() => handleDeleteConcept(concept)}
                    >
                      <Trash2 size={14} color="#C53030" />
                    </TouchableOpacity>
                  </View>
                </View>
                
                {concept.description && (
                  <Text style={styles.conceptDescription} numberOfLines={2}>
                    {concept.description}
                  </Text>
                )}

                <View style={styles.subtopicsPreview}>
                  <Text style={styles.subtopicsLabel}>
                    {concept.subtopics.length} Subtopic{concept.subtopics.length !== 1 ? 's' : ''}:
                  </Text>
                  <View style={styles.subtopicsList}>
                    {concept.subtopics.slice(0, 3).map((st, idx) => (
                      <View key={st.id} style={styles.subtopicTag}>
                        <Text style={styles.subtopicTagText}>{st.title}</Text>
                      </View>
                    ))}
                    {concept.subtopics.length > 3 && (
                      <Text style={styles.moreSubtopics}>+{concept.subtopics.length - 3} more</Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })
        )}

        {/* Concept Modal */}
        <Modal
          visible={showConceptModal}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={() => setShowConceptModal(false)}
        >
          <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setShowConceptModal(false)}>
                <X size={24} color="#1A1A1A" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {editingConcept ? 'Edit Concept' : 'Add Difficult Concept'}
              </Text>
              <TouchableOpacity onPress={handleSaveConcept}>
                <Check size={24} color="#22592d" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Subject Selection */}
              <Text style={styles.formLabel}>Subject *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectSelector}>
                {subjects.map(subject => (
                  <TouchableOpacity
                    key={subject.id}
                    style={[
                      styles.subjectOption,
                      conceptForm.subjectSlug === subject.slug && styles.subjectOptionActive
                    ]}
                    onPress={() => setConceptForm(prev => ({ ...prev, subjectSlug: subject.slug }))}
                  >
                    <Text style={[
                      styles.subjectOptionText,
                      conceptForm.subjectSlug === subject.slug && { color: '#FFFFFF' }
                    ]}>
                      {subject.short_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Topic Title */}
              <Text style={styles.formLabel}>Topic Title *</Text>
              <TextInput
                style={styles.formInput}
                value={conceptForm.topicTitle}
                onChangeText={(text) => setConceptForm(prev => ({ ...prev, topicTitle: text }))}
                placeholder="e.g., Trigonometric Identities"
              />

              {/* Icon */}
              <Text style={styles.formLabel}>Icon (emoji)</Text>
              <TextInput
                style={[styles.formInput, { width: 80 }]}
                value={conceptForm.icon}
                onChangeText={(text) => setConceptForm(prev => ({ ...prev, icon: text }))}
                placeholder="📚"
              />

              {/* Description */}
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea]}
                value={conceptForm.description}
                onChangeText={(text) => setConceptForm(prev => ({ ...prev, description: text }))}
                placeholder="Brief overview of why this topic is challenging..."
                multiline
                numberOfLines={3}
              />

              {/* Video URL */}
              <Text style={styles.formLabel}>Video URL (optional)</Text>
              <TextInput
                style={styles.formInput}
                value={conceptForm.videoUrl}
                onChangeText={(text) => setConceptForm(prev => ({ ...prev, videoUrl: text }))}
                placeholder="https://youtube.com/..."
              />

              {/* Subtopics */}
              <View style={styles.subtopicsSection}>
                <View style={styles.subtopicsHeader}>
                  <Text style={styles.subtopicsSectionTitle}>Subtopics *</Text>
                  <TouchableOpacity style={styles.addSubtopicBtn} onPress={addSubtopic}>
                    <Plus size={16} color="#22592d" />
                    <Text style={styles.addSubtopicText}>Add Subtopic</Text>
                  </TouchableOpacity>
                </View>

                {conceptForm.subtopics.map((subtopic, stIndex) => (
                  <View key={subtopic.id || stIndex} style={styles.subtopicForm}>
                    <View style={styles.subtopicFormHeader}>
                      <Text style={styles.subtopicFormTitle}>Subtopic {stIndex + 1}</Text>
                      {conceptForm.subtopics.length > 1 && (
                        <TouchableOpacity onPress={() => removeSubtopic(stIndex)}>
                          <Trash2 size={18} color="#C53030" />
                        </TouchableOpacity>
                      )}
                    </View>

                    <TextInput
                      style={styles.formInput}
                      value={subtopic.title}
                      onChangeText={(text) => updateSubtopic(stIndex, 'title', text)}
                      placeholder="Subtopic title"
                    />

                    <TextInput
                      style={[styles.formInput, styles.formTextArea]}
                      value={subtopic.explanation}
                      onChangeText={(text) => updateSubtopic(stIndex, 'explanation', text)}
                      placeholder="Detailed explanation of this concept..."
                      multiline
                      numberOfLines={4}
                    />

                    {/* Tips */}
                    <View style={styles.tipsSection}>
                      <View style={styles.tipsSectionHeader}>
                        <Text style={styles.tipsLabel}>Tips (optional)</Text>
                        <TouchableOpacity onPress={() => addTipToSubtopic(stIndex)}>
                          <Plus size={16} color="#22592d" />
                        </TouchableOpacity>
                      </View>
                      {(subtopic.tips || []).map((tip, tipIndex) => (
                        <View key={tipIndex} style={styles.tipRow}>
                          <TextInput
                            style={[styles.formInput, styles.tipInput]}
                            value={tip}
                            onChangeText={(text) => updateTipInSubtopic(stIndex, tipIndex, text)}
                            placeholder={`Tip ${tipIndex + 1}`}
                          />
                          <TouchableOpacity 
                            style={styles.removeTipBtn}
                            onPress={() => removeTipFromSubtopic(stIndex, tipIndex)}
                          >
                            <X size={16} color="#C53030" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>
        </Modal>
      </View>
    );
  };

  // Subject Modal
  const renderSubjectModal = () => (
    <Modal
      visible={showSubjectModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowSubjectModal(false)}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowSubjectModal(false)}>
            <X size={24} color="#1A1A1A" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {editingSubject ? 'Edit Subject' : 'Add Subject'}
          </Text>
          <TouchableOpacity onPress={handleSaveSubject}>
            <Check size={24} color="#22592d" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Subject Name */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Subject Name *</Text>
            <TextInput
              style={styles.formInput}
              value={subjectForm.name}
              onChangeText={(text) => setSubjectForm({ ...subjectForm, name: text })}
              placeholder="e.g., Elective Mathematics"
              placeholderTextColor="#8E8E93"
            />
          </View>

          {/* Short Name */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Short Name</Text>
            <TextInput
              style={styles.formInput}
              value={subjectForm.short_name}
              onChangeText={(text) => setSubjectForm({ ...subjectForm, short_name: text })}
              placeholder="e.g., E-Maths"
              placeholderTextColor="#8E8E93"
            />
          </View>

          {/* Slug */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Slug (URL-friendly)</Text>
            <TextInput
              style={styles.formInput}
              value={subjectForm.slug}
              onChangeText={(text) => setSubjectForm({ ...subjectForm, slug: text })}
              placeholder="e.g., elective-mathematics"
              placeholderTextColor="#8E8E93"
              autoCapitalize="none"
            />
          </View>

          {/* Description */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Description</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={subjectForm.description}
              onChangeText={(text) => setSubjectForm({ ...subjectForm, description: text })}
              placeholder="Brief description of the subject"
              placeholderTextColor="#8E8E93"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Difficulty */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Difficulty</Text>
            <View style={styles.segmentedControl}>
              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  subjectForm.difficulty === 'Core' && styles.segmentButtonActive
                ]}
                onPress={() => setSubjectForm({ ...subjectForm, difficulty: 'Core' })}
              >
                <Text style={[
                  styles.segmentText,
                  subjectForm.difficulty === 'Core' && styles.segmentTextActive
                ]}>Core</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.segmentButton,
                  subjectForm.difficulty === 'Elective' && styles.segmentButtonActive
                ]}
                onPress={() => setSubjectForm({ ...subjectForm, difficulty: 'Elective' })}
              >
                <Text style={[
                  styles.segmentText,
                  subjectForm.difficulty === 'Elective' && styles.segmentTextActive
                ]}>Elective</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Icon Selection */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Icon</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.iconOptions}>
                {iconOptions.map((icon) => (
                  <TouchableOpacity
                    key={icon}
                    style={[
                      styles.iconOption,
                      subjectForm.icon_name === icon && styles.iconOptionActive,
                      { borderColor: subjectForm.icon_name === icon ? '#22592d' : '#E5E5EA' }
                    ]}
                    onPress={() => setSubjectForm({ ...subjectForm, icon_name: icon })}
                  >
                    <Text style={styles.iconOptionText}>{icon}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Color Selection */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Color Theme</Text>
            <View style={styles.colorOptions}>
              {colorOptions.map((option) => (
                <TouchableOpacity
                  key={option.name}
                  style={[
                    styles.colorOption,
                    subjectForm.color === option.color && styles.colorOptionActive
                  ]}
                  onPress={() => setSubjectForm({ 
                    ...subjectForm, 
                    color: option.color,
                    background_color: option.bg 
                  })}
                >
                  <View style={[styles.colorPreview, { backgroundColor: option.color }]} />
                  <Text style={styles.colorName}>{option.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Display Order */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Display Order</Text>
            <TextInput
              style={styles.formInput}
              value={String(subjectForm.display_order)}
              onChangeText={(text) => setSubjectForm({ ...subjectForm, display_order: parseInt(text) || 0 })}
              placeholder="0"
              placeholderTextColor="#8E8E93"
              keyboardType="number-pad"
            />
          </View>

          {/* Active Status */}
          <View style={styles.formGroupRow}>
            <Text style={styles.formLabel}>Active</Text>
            <Switch
              value={subjectForm.is_active}
              onValueChange={(value) => setSubjectForm({ ...subjectForm, is_active: value })}
              trackColor={{ false: '#E5E5EA', true: '#38A169' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  // Topic Modal
  const renderTopicModal = () => {
    const iconSuggestions = ['∩', '∪', 'x', 'θ', '∂', '∫', 'Σ', 'σ', 'P', '→', '▢', '◎', '½', '2', 'α', 'β', 'π', '∞', '√', '±'];
    
    return (
      <Modal
        visible={showTopicModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTopicModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowTopicModal(false)}>
              <X size={24} color="#1A1A1A" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingTopic ? 'Edit Topic' : 'Add New Topic'}
            </Text>
            <TouchableOpacity onPress={handleSaveTopic}>
              <Check size={24} color="#22592d" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
            {/* Subject Selection */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Subject *</Text>
              <View style={styles.subjectSelectorModal}>
                {subjects.map((subject) => (
                  <TouchableOpacity
                    key={subject.id}
                    style={[
                      styles.subjectOption,
                      topicForm.subjectSlug === subject.slug && styles.subjectOptionActive,
                      { borderColor: subject.color }
                    ]}
                    onPress={() => setTopicForm({ ...topicForm, subjectSlug: subject.slug })}
                  >
                    <View style={[styles.subjectOptionDot, { backgroundColor: subject.color }]} />
                    <Text style={[
                      styles.subjectOptionText,
                      topicForm.subjectSlug === subject.slug && { color: subject.color, fontWeight: '600' }
                    ]}>
                      {subject.short_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Topic Title */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Topic Title *</Text>
              <TextInput
                style={styles.formInput}
                value={topicForm.title}
                onChangeText={(text) => setTopicForm({ ...topicForm, title: text })}
                placeholder="e.g., Differentiation"
                placeholderTextColor="#8E8E93"
              />
            </View>

            {/* Topic Icon */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Icon Symbol *</Text>
              <TextInput
                style={[styles.formInput, { fontSize: 24, textAlign: 'center' }]}
                value={topicForm.icon}
                onChangeText={(text) => setTopicForm({ ...topicForm, icon: text })}
                placeholder="∂"
                placeholderTextColor="#8E8E93"
                maxLength={2}
              />
              <Text style={styles.formHelperText}>Use a mathematical symbol that represents this topic</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                <View style={styles.iconSuggestions}>
                  {iconSuggestions.map((icon) => (
                    <TouchableOpacity
                      key={icon}
                      style={[
                        styles.iconSuggestionButton,
                        topicForm.icon === icon && styles.iconSuggestionButtonActive
                      ]}
                      onPress={() => setTopicForm({ ...topicForm, icon })}
                    >
                      <Text style={styles.iconSuggestionText}>{icon}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>

            {/* Years Available */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Years Available</Text>
              <View style={styles.yearsContainer}>
                {['2018', '2019', '2020', '2021', '2022', '2023', '2024'].map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.yearChip,
                      topicForm.yearsAvailable.includes(year) && styles.yearChipActive
                    ]}
                    onPress={() => {
                      const newYears = topicForm.yearsAvailable.includes(year)
                        ? topicForm.yearsAvailable.filter(y => y !== year)
                        : [...topicForm.yearsAvailable, year];
                      setTopicForm({ ...topicForm, yearsAvailable: newYears });
                    }}
                  >
                    <Text style={[
                      styles.yearChipText,
                      topicForm.yearsAvailable.includes(year) && styles.yearChipTextActive
                    ]}>
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={{ height: 40 }} />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  // Question Modal
  const renderQuestionModal = () => (
    <Modal
      visible={showQuestionModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowQuestionModal(false)}
    >
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowQuestionModal(false)}>
            <X size={24} color="#1A1A1A" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {editingQuestion ? 'Edit Question' : 'Add New Question'}
          </Text>
          <TouchableOpacity onPress={handleSaveQuestion}>
            <Check size={24} color="#22592d" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
          {/* Year and Question Number Row */}
          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.formLabel}>Year *</Text>
              <View style={styles.yearSelector}>
                {['2023', '2022', '2021', '2020', '2019'].map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.yearOption,
                      questionForm.year === year && styles.yearOptionActive
                    ]}
                    onPress={() => setQuestionForm({ ...questionForm, year })}
                  >
                    <Text style={[
                      styles.yearOptionText,
                      questionForm.year === year && styles.yearOptionTextActive
                    ]}>
                      {year}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.formLabel}>Question # *</Text>
              <TextInput
                style={styles.formInput}
                value={questionForm.questionNumber}
                onChangeText={(text) => setQuestionForm({ ...questionForm, questionNumber: text })}
                placeholder="Q15a"
                placeholderTextColor="#8E8E93"
              />
            </View>
          </View>

          {/* Question Text */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Question Text *</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea, { minHeight: 100 }]}
              value={questionForm.questionText}
              onChangeText={(text) => setQuestionForm({ ...questionForm, questionText: text })}
              placeholder="Enter the full question text..."
              placeholderTextColor="#8E8E93"
              multiline
              numberOfLines={4}
            />
          </View>

          {/* Solution Steps */}
          <View style={styles.formGroup}>
            <View style={styles.formLabelRow}>
              <Text style={styles.formLabel}>Solution Steps</Text>
              <TouchableOpacity style={styles.addStepButton} onPress={addSolutionStep}>
                <Plus size={16} color="#22592d" />
                <Text style={styles.addStepText}>Add Step</Text>
              </TouchableOpacity>
            </View>
            {questionForm.solutionSteps.map((step, index) => (
              <View key={index} style={styles.stepInputContainer}>
                <View style={styles.stepNumber}>
                  <Text style={styles.stepNumberText}>{index + 1}</Text>
                </View>
                <TextInput
                  style={[styles.formInput, styles.stepInput]}
                  value={step}
                  onChangeText={(text) => updateSolutionStep(index, text)}
                  placeholder={`Step ${index + 1}...`}
                  placeholderTextColor="#8E8E93"
                  multiline
                />
                {questionForm.solutionSteps.length > 1 && (
                  <TouchableOpacity
                    style={styles.removeStepButton}
                    onPress={() => removeSolutionStep(index)}
                  >
                    <X size={16} color="#C53030" />
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>

          {/* Final Answer */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Final Answer *</Text>
            <TextInput
              style={styles.formInput}
              value={questionForm.finalAnswer}
              onChangeText={(text) => setQuestionForm({ ...questionForm, finalAnswer: text })}
              placeholder="e.g., dy/dx = 12x³ - 6x² + 10x - 7"
              placeholderTextColor="#8E8E93"
            />
          </View>

          {/* Explanation */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Explanation</Text>
            <TextInput
              style={[styles.formInput, styles.formTextArea]}
              value={questionForm.explanation}
              onChangeText={(text) => setQuestionForm({ ...questionForm, explanation: text })}
              placeholder="Brief explanation of the solution approach..."
              placeholderTextColor="#8E8E93"
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Difficulty and Marks Row */}
          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.formLabel}>Difficulty</Text>
              <View style={styles.difficultySelector}>
                {(['Easy', 'Medium', 'Hard'] as const).map((diff) => {
                  const colors = {
                    'Easy': '#38A169',
                    'Medium': '#D4A012',
                    'Hard': '#C53030',
                  };
                  return (
                    <TouchableOpacity
                      key={diff}
                      style={[
                        styles.difficultyOption,
                        questionForm.difficulty === diff && { 
                          backgroundColor: colors[diff],
                          borderColor: colors[diff]
                        }
                      ]}
                      onPress={() => setQuestionForm({ ...questionForm, difficulty: diff })}
                    >
                      <Text style={[
                        styles.difficultyOptionText,
                        questionForm.difficulty === diff && styles.difficultyOptionTextActive
                      ]}>
                        {diff}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
            <View style={[styles.formGroup, { flex: 0.5, marginLeft: 8 }]}>
              <Text style={styles.formLabel}>Marks</Text>
              <TextInput
                style={styles.formInput}
                value={String(questionForm.marks)}
                onChangeText={(text) => setQuestionForm({ ...questionForm, marks: parseInt(text) || 0 })}
                placeholder="5"
                placeholderTextColor="#8E8E93"
                keyboardType="number-pad"
              />
            </View>
          </View>

          {/* Video Explanation Section */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Video Explanation (Optional)</Text>
            
            {/* Video Input Mode Toggle */}
            <View style={styles.videoModeToggle}>
              <TouchableOpacity
                style={[
                  styles.videoModeButton,
                  videoInputMode === 'url' && styles.videoModeButtonActive
                ]}
                onPress={() => setVideoInputMode('url')}
              >
                <Link size={16} color={videoInputMode === 'url' ? '#FFFFFF' : '#8E8E93'} />
                <Text style={[
                  styles.videoModeText,
                  videoInputMode === 'url' && styles.videoModeTextActive
                ]}>URL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.videoModeButton,
                  videoInputMode === 'upload' && styles.videoModeButtonActive
                ]}
                onPress={() => setVideoInputMode('upload')}
              >
                <Upload size={16} color={videoInputMode === 'upload' ? '#FFFFFF' : '#8E8E93'} />
                <Text style={[
                  styles.videoModeText,
                  videoInputMode === 'upload' && styles.videoModeTextActive
                ]}>Upload</Text>
              </TouchableOpacity>
            </View>

            {videoInputMode === 'url' ? (
              /* URL Input */
              <TextInput
                style={styles.formInput}
                value={questionForm.videoUrl}
                onChangeText={(text) => setQuestionForm({ ...questionForm, videoUrl: text })}
                placeholder="https://youtube.com/watch?v=..."
                placeholderTextColor="#8E8E93"
                autoCapitalize="none"
                keyboardType="url"
              />
            ) : (
              /* Video Upload */
              <View style={styles.videoUploadContainer}>
                {selectedVideo ? (
                  /* Selected Video Preview */
                  <View style={styles.selectedVideoCard}>
                    <View style={styles.selectedVideoInfo}>
                      <View style={styles.videoIconContainer}>
                        <Film size={24} color="#22592d" />
                      </View>
                      <View style={styles.videoDetails}>
                        <Text style={styles.videoFileName} numberOfLines={1}>
                          {selectedVideo.name}
                        </Text>
                        <Text style={styles.videoFileSize}>
                          {formatFileSize(selectedVideo.size)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={styles.removeVideoButton}
                        onPress={removeSelectedVideo}
                        activeOpacity={0.7}
                      >
                        <X size={18} color="#C53030" />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.videoPreviewBar}>
                      <Play size={14} color="#22592d" />
                      <Text style={styles.videoPreviewText}>
                        {questionForm.videoUrl && /^https?:\/\//.test(questionForm.videoUrl) 
                          ? '✅ Uploaded to cloud' 
                          : 'Video selected (local)'}
                      </Text>
                    </View>
                    {/* Cloud upload action */}
                    {(!questionForm.videoUrl || !/^https?:\/\//.test(questionForm.videoUrl)) && (
                      <View style={{ margin: 12, gap: 8 }}>
                        <TouchableOpacity
                          style={styles.addButton}
                          onPress={uploadSelectedVideoToCloud}
                          disabled={cloudUploading}
                          activeOpacity={0.8}
                        >
                          {cloudUploading ? (
                            <>
                              <ActivityIndicator size="small" color="#FFFFFF" />
                              <Text style={styles.addButtonText}>Uploading... Please wait</Text>
                            </>
                          ) : (
                            <>
                              <Upload size={18} color="#FFFFFF" />
                              <Text style={styles.addButtonText}>Upload to Cloud (Supabase)</Text>
                            </>
                          )}
                        </TouchableOpacity>
                        <Text style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
                          💡 Tip: You can save without uploading. The video will use the local file.
                        </Text>
                      </View>
                    )}
                  </View>
                ) : (
                  /* Upload Button */
                  <View style={styles.videoUploadButtonContainer}>
                    <TouchableOpacity
                      style={styles.videoUploadButton}
                      onPress={() => {
                        console.log('Gallery button pressed');
                        pickVideoFromGallery();
                      }}
                      disabled={uploadingVideo}
                      activeOpacity={0.6}
                    >
                      {uploadingVideo ? (
                        <ActivityIndicator size="large" color="#22592d" />
                      ) : (
                        <>
                          <View style={styles.uploadIconCircle}>
                            <Upload size={24} color="#22592d" />
                          </View>
                          <Text style={styles.uploadMainText}>Tap to select from Gallery</Text>
                          <Text style={styles.uploadSubText}>MP4, MOV • Max 100MB</Text>
                        </>
                      )}
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                      style={styles.videoUploadButtonAlt}
                      onPress={() => {
                        console.log('Files button pressed');
                        pickVideoFromFiles();
                      }}
                      disabled={uploadingVideo}
                      activeOpacity={0.6}
                    >
                      <Text style={styles.uploadAltText}>📂 Or select from Files</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* Video Duration */}
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Video Duration</Text>
            <TextInput
              style={styles.formInput}
              value={questionForm.videoDuration}
              onChangeText={(text) => setQuestionForm({ ...questionForm, videoDuration: text })}
              placeholder="8:45"
              placeholderTextColor="#8E8E93"
            />
            {videoInputMode === 'upload' && selectedVideo && (
              <Text style={styles.formHint}>Duration auto-filled from video</Text>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient colors={['#22592d', '#1a4423']} style={styles.headerGradient}>
          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Subjects Admin</Text>
            <View style={{ width: 44 }} />
          </View>
        </LinearGradient>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#22592d', '#1a4423']} style={styles.headerGradient}>
        <View style={styles.headerNav}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Subjects Admin</Text>
          <View style={{ width: 44 }} />
        </View>
        <Text style={styles.headerSubtitle}>
          Manage subjects, syllabus, and content
        </Text>
      </LinearGradient>

      {/* Section Tabs */}
      <View style={styles.tabsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.tabs}>
            {renderSectionTab('subjects', BookOpen, 'Subjects')}
            {renderSectionTab('syllabus', BookMarked, 'Syllabus')}
            {renderSectionTab('past-questions', ClipboardList, 'Questions')}
            {renderSectionTab('difficult-concepts', AlertTriangle, 'Concepts')}
          </View>
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {activeSection === 'subjects' && renderSubjectsSection()}
        {activeSection === 'syllabus' && renderSyllabusSection()}
        {activeSection === 'past-questions' && renderPastQuestionsSection()}
        {activeSection === 'difficult-concepts' && renderDifficultConceptsSection()}
      </ScrollView>

      {/* Modals */}
      {renderSubjectModal()}
      {renderTopicModal()}
      {renderQuestionModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  headerGradient: {
    paddingTop: 12,
    paddingBottom: 20,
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 4,
  },
  tabsContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  sectionTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    gap: 6,
  },
  sectionTabActive: {
    backgroundColor: '#E8F5E9',
  },
  sectionTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  sectionTabTextActive: {
    color: '#22592d',
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  sectionContent: {
    padding: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 20,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  disabledButton: {
    backgroundColor: '#F2F2F7',
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  itemColorIndicator: {
    width: 4,
  },
  itemContent: {
    flex: 1,
    padding: 16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  itemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  itemSubtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 6,
  },
  itemDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 10,
  },
  itemMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  metaBadge: {
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  metaText: {
    fontSize: 11,
    color: '#666666',
    fontWeight: '500',
  },
  itemActions: {
    justifyContent: 'center',
    paddingRight: 12,
    gap: 12,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#C7C7CC',
    marginTop: 4,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    alignItems: 'flex-start',
    gap: 12,
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  infoCardText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  instructionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  instructionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
    marginTop: 12,
  },
  instructionText: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 20,
  },
  instructionCode: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#22592d',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    lineHeight: 18,
  },
  subsectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
    marginTop: 8,
  },
  syllabusOverviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  syllabusIndicator: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  syllabusInfo: {
    flex: 1,
  },
  syllabusSubjectName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  syllabusStatus: {
    fontSize: 13,
    color: '#8E8E93',
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  formGroupRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  formTextArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  segmentButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  segmentTextActive: {
    color: '#1A1A1A',
    fontWeight: '600',
  },
  iconOptions: {
    flexDirection: 'row',
    gap: 10,
  },
  iconOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    backgroundColor: '#FFFFFF',
  },
  iconOptionActive: {
    backgroundColor: '#E8F5E9',
  },
  iconOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  colorOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  colorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E5EA',
    gap: 8,
  },
  colorOptionActive: {
    borderColor: '#22592d',
    backgroundColor: '#E8F5E9',
  },
  colorPreview: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  colorName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1A1A1A',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#22592d',
  },
  // Past Questions Section Styles
  viewModeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  viewModeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  viewModeButtonActive: {
    backgroundColor: '#22592d',
  },
  viewModeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  viewModeTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  selectorContainer: {
    marginBottom: 16,
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  selectorChips: {
    flexDirection: 'row',
    gap: 8,
  },
  selectorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    gap: 6,
  },
  selectorChipActive: {
    backgroundColor: '#E8F5E9',
    borderColor: '#22592d',
  },
  selectorChipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  selectorChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666666',
  },
  selectorChipTextActive: {
    color: '#22592d',
    fontWeight: '600',
  },
  topicTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topicIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topicIconText: {
    fontSize: 18,
    fontWeight: '600',
  },
  topicChipIcon: {
    fontSize: 14,
  },
  // Question Card Styles
  questionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  questionMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
  },
  yearBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  yearText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#1976D2',
  },
  questionNumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#F2F2F7',
    gap: 4,
  },
  questionNumText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#666666',
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  marksBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFF3E0',
    gap: 4,
  },
  marksText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#E65100',
  },
  questionActions: {
    flexDirection: 'row',
    gap: 6,
  },
  smallActionButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 14,
    color: '#1A1A1A',
    lineHeight: 20,
    marginBottom: 12,
  },
  questionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  topicLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  videoIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  videoDuration: {
    fontSize: 11,
    color: '#22592d',
    fontWeight: '500',
  },
  answerPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 10,
    gap: 8,
  },
  answerLabel: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '600',
  },
  answerText: {
    fontSize: 12,
    color: '#22592d',
    fontWeight: '500',
    flex: 1,
  },
  // Modal Form Styles
  formRow: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  formLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  formHelperText: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  subjectSelectorModal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subjectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E5E5EA',
    gap: 6,
  },
  subjectOptionActive: {
    backgroundColor: '#E8F5E9',
  },
  subjectOptionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  subjectOptionText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666666',
  },
  iconSuggestions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconSuggestionButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconSuggestionButtonActive: {
    backgroundColor: '#E8F5E9',
    borderWidth: 2,
    borderColor: '#22592d',
  },
  iconSuggestionText: {
    fontSize: 18,
  },
  yearsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  yearChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
  },
  yearChipActive: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#22592d',
  },
  yearChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666666',
  },
  yearChipTextActive: {
    color: '#22592d',
    fontWeight: '600',
  },
  yearSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  yearOption: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
  },
  yearOptionActive: {
    backgroundColor: '#22592d',
  },
  yearOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
  },
  yearOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  addStepButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  addStepText: {
    fontSize: 13,
    color: '#22592d',
    fontWeight: '600',
  },
  stepInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    gap: 8,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#22592d',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
  },
  stepNumberText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  stepInput: {
    flex: 1,
  },
  removeStepButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  difficultySelector: {
    flexDirection: 'row',
    gap: 6,
  },
  difficultyOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    alignItems: 'center',
  },
  difficultyOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
  },
  difficultyOptionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  // Video Upload Styles
  videoModeToggle: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F7',
    borderRadius: 10,
    padding: 4,
    marginBottom: 12,
  },
  videoModeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 6,
  },
  videoModeButtonActive: {
    backgroundColor: '#22592d',
  },
  videoModeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  videoModeTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  videoUploadContainer: {
    marginTop: 4,
  },
  videoUploadButton: {
    backgroundColor: '#F8FBF8',
    borderWidth: 2,
    borderColor: '#22592d',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
  videoUploadButtonContainer: {
    gap: 12,
  },
  videoUploadButtonAlt: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  uploadAltText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  uploadIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  uploadMainText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#22592d',
    marginBottom: 4,
  },
  uploadSubText: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
  },
  selectedVideoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    overflow: 'hidden',
  },
  selectedVideoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  videoIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoDetails: {
    flex: 1,
  },
  videoFileName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  videoFileSize: {
    fontSize: 12,
    color: '#8E8E93',
  },
  removeVideoButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoPreviewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FBF8',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    gap: 8,
  },
  videoPreviewText: {
    fontSize: 13,
    color: '#22592d',
    fontWeight: '500',
  },
  formHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 6,
    fontStyle: 'italic',
  },
  // Difficult Concepts Styles
  conceptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  conceptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  conceptTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  conceptIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  conceptTitleContainer: {
    flex: 1,
  },
  conceptTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  conceptSubject: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  conceptActions: {
    flexDirection: 'row',
    gap: 8,
  },
  conceptDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  subtopicsPreview: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 12,
  },
  subtopicsLabel: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
    marginBottom: 8,
  },
  subtopicsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  subtopicTag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  subtopicTagText: {
    fontSize: 12,
    color: '#22592d',
    fontWeight: '500',
  },
  moreSubtopics: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
    alignSelf: 'center',
  },
  subtopicsSection: {
    marginTop: 16,
  },
  subtopicsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subtopicsSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  addSubtopicBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
  },
  addSubtopicText: {
    fontSize: 13,
    color: '#22592d',
    fontWeight: '600',
  },
  subtopicForm: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  subtopicFormHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  subtopicFormTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#22592d',
  },
  tipsSection: {
    marginTop: 12,
  },
  tipsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipsLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  tipInput: {
    flex: 1,
    marginBottom: 0,
  },
  removeTipBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  subjectSelector: {
    marginBottom: 16,
  },
  filterSection: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  subjectChips: {
    flexDirection: 'row',
  },
  subjectChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
    marginRight: 8,
  },
  subjectChipActive: {
    backgroundColor: '#22592d',
  },
  subjectChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  subjectChipTextActive: {
    color: '#FFFFFF',
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 4,
    textAlign: 'center',
  },
});
