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
  StatusBar,
  Alert,
  Platform,
  KeyboardAvoidingView,
  Modal,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft,
  Save,
  Puzzle,
  Plus,
  X,
  Trash2,
  Video,
  FileText,
  Lightbulb,
  AlertTriangle,
  Star,
  CheckCircle2,
  Youtube,
  BookOpen,
  FolderOpen,
  ChevronDown,
  Link2,
  Search,
  Upload,
  Film,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase } from '@/lib/supabase';
import { 
  difficultConceptsService, 
  syllabusService,
  DifficultConcept,
  ConceptExplanation,
  ConceptVideo,
  ConceptKeyPoint,
  SyllabusYear,
  SyllabusTerm,
  SyllabusTopic,
  GENERAL_CONCEPT_CATEGORIES,
} from '@/lib/supabase';

const THEME = {
  primary: '#8B5CF6',
  primaryLight: '#A78BFA',
  primaryBg: '#F5F3FF',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
};

const subjectThemes: Record<string, { primary: string; gradient: [string, string, string] }> = {
  'elective-mathematics': { primary: '#22592d', gradient: ['#22592d', '#2E7D32', '#388E3C'] },
  'integrated-science': { primary: '#0D47A1', gradient: ['#0D47A1', '#1565C0', '#1976D2'] },
  'core-mathematics': { primary: '#E65100', gradient: ['#E65100', '#F57C00', '#FF9800'] },
  'elective-biology': { primary: '#1B5E20', gradient: ['#1B5E20', '#2E7D32', '#43A047'] },
  'elective-chemistry': { primary: '#6A1B9A', gradient: ['#6A1B9A', '#8E24AA', '#9C27B0'] },
  'elective-physics': { primary: '#B71C1C', gradient: ['#B71C1C', '#C62828', '#D32F2F'] },
};

const KEY_POINT_TYPES = [
  { value: 'tip', label: 'Tip', icon: Lightbulb, color: '#1D4ED8', bg: '#DBEAFE' },
  { value: 'warning', label: 'Warning', icon: AlertTriangle, color: '#DC2626', bg: '#FEE2E2' },
  { value: 'important', label: 'Important', icon: Star, color: '#D97706', bg: '#FEF3C7' },
  { value: 'example', label: 'Example', icon: CheckCircle2, color: '#059669', bg: '#D1FAE5' },
];

type ConceptMode = 'topic' | 'general';

export default function ConceptEditScreen() {
  const { id, conceptId, mode } = useLocalSearchParams<{ 
    id: string; 
    conceptId?: string; 
    mode: 'create' | 'edit';
  }>();
  
  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);
  
  // Concept type
  const [conceptMode, setConceptMode] = useState<ConceptMode>('topic');
  
  // Basic info
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPublished, setIsPublished] = useState(false);
  
  // Topic linking
  const [syllabusYears, setSyllabusYears] = useState<SyllabusYear[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedTopicTitle, setSelectedTopicTitle] = useState<string>('');
  const [showTopicPicker, setShowTopicPicker] = useState(false);
  
  // General concept category
  const [category, setCategory] = useState<string>('');
  
  // Related content (for editing)
  const [explanations, setExplanations] = useState<ConceptExplanation[]>([]);
  const [videos, setVideos] = useState<ConceptVideo[]>([]);
  const [keyPoints, setKeyPoints] = useState<ConceptKeyPoint[]>([]);
  
  // New content forms
  const [showAddExplanation, setShowAddExplanation] = useState(false);
  const [newExplanationTitle, setNewExplanationTitle] = useState('');
  const [newExplanationContent, setNewExplanationContent] = useState('');
  
  const [showAddVideo, setShowAddVideo] = useState(false);
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoDescription, setNewVideoDescription] = useState('');
  
  const [showAddKeyPoint, setShowAddKeyPoint] = useState(false);
  const [newKeyPointText, setNewKeyPointText] = useState('');
  const [newKeyPointType, setNewKeyPointType] = useState<'tip' | 'warning' | 'important' | 'example'>('tip');

  // Video upload modal state
  const [showVideoUploadModal, setShowVideoUploadModal] = useState(false);
  const [pendingVideoUri, setPendingVideoUri] = useState<string | null>(null);
  const [pendingVideoExt, setPendingVideoExt] = useState<string>('mp4');
  const [uploadVideoTitle, setUploadVideoTitle] = useState('');
  const [uploadVideoCaption, setUploadVideoCaption] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  const subjectSlug = id as string;
  const theme = subjectThemes[subjectSlug] || subjectThemes['core-mathematics'];
  const isCreating = mode === 'create';

  useEffect(() => {
    loadSyllabus();
    if (!isCreating && conceptId) {
      loadConcept();
    }
  }, [conceptId, isCreating]);

  const loadSyllabus = async () => {
    try {
      const years = await syllabusService.getSyllabusForSubject(subjectSlug);
      setSyllabusYears(years);
    } catch (error) {
      console.error('Error loading syllabus:', error);
    }
  };

  const loadConcept = async () => {
    try {
      setLoading(true);
      const data = await difficultConceptsService.getConceptById(conceptId!);
      if (data) {
        setTitle(data.title);
        setDescription(data.description || '');
        setIsPublished(data.is_published);
        setExplanations(data.explanations || []);
        setVideos(data.videos || []);
        setKeyPoints(data.key_points || []);
        
        if (data.topic_id) {
          setConceptMode('topic');
          setSelectedTopicId(data.topic_id);
          setSelectedTopicTitle(data.topic_title || 'Linked topic');
        } else {
          setConceptMode('general');
          setCategory(data.category || '');
        }
      }
    } catch (error) {
      console.error('Error loading concept:', error);
      Alert.alert('Error', 'Failed to load concept');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (conceptMode === 'topic' && !selectedTopicId) {
      Alert.alert('Error', 'Please select a syllabus topic');
      return;
    }

    if (conceptMode === 'general' && !category) {
      Alert.alert('Error', 'Please select a category');
      return;
    }

    try {
      setSaving(true);

      if (isCreating) {
        const newConcept = await difficultConceptsService.createConcept({
          subject_slug: subjectSlug,
          topic_id: conceptMode === 'topic' ? selectedTopicId! : undefined,
          title: title.trim(),
          description: description.trim() || undefined,
          category: conceptMode === 'general' ? category : undefined,
          is_published: isPublished,
        });
        
        Alert.alert('Success', 'Concept created! You can now add videos, explanations, and key points.', [
          { 
            text: 'Continue Editing', 
            onPress: () => {
              router.replace({
                pathname: '/subject/[id]/concept-edit',
                params: { id: subjectSlug, conceptId: newConcept.id, mode: 'edit' },
              });
            }
          }
        ]);
      } else {
        await difficultConceptsService.updateConcept(conceptId!, {
          topic_id: conceptMode === 'topic' ? selectedTopicId! : undefined,
          title: title.trim(),
          description: description.trim() || undefined,
          category: conceptMode === 'general' ? category : undefined,
          is_published: isPublished,
        });
        
        Alert.alert('Success', 'Concept updated successfully!');
      }
    } catch (error: any) {
      console.error('Save error:', error);
      Alert.alert('Error', error.message || 'Failed to save concept');
    } finally {
      setSaving(false);
    }
  };

  // Topic picker helpers
  const getAllTopics = (): { topic: SyllabusTopic; term: SyllabusTerm; year: SyllabusYear }[] => {
    const result: { topic: SyllabusTopic; term: SyllabusTerm; year: SyllabusYear }[] = [];
    syllabusYears.forEach(year => {
      (year.terms || []).forEach(term => {
        (term.topics || []).forEach(topic => {
          result.push({ topic, term, year });
        });
      });
    });
    return result;
  };

  const selectTopic = (topicId: string, topicTitle: string) => {
    setSelectedTopicId(topicId);
    setSelectedTopicTitle(topicTitle);
    setShowTopicPicker(false);
  };

  // Explanation handlers
  const handleAddExplanation = async () => {
    if (!newExplanationTitle.trim() || !newExplanationContent.trim()) {
      Alert.alert('Error', 'Please fill in both title and content');
      return;
    }

    try {
      const newExp = await difficultConceptsService.createExplanation({
        concept_id: conceptId!,
        section_title: newExplanationTitle.trim(),
        content: newExplanationContent.trim(),
      });
      setExplanations([...explanations, newExp]);
      setNewExplanationTitle('');
      setNewExplanationContent('');
      setShowAddExplanation(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to add explanation');
    }
  };

  const handleDeleteExplanation = async (expId: string) => {
    try {
      await difficultConceptsService.deleteExplanation(expId);
      setExplanations(explanations.filter(e => e.id !== expId));
    } catch (error) {
      Alert.alert('Error', 'Failed to delete explanation');
    }
  };

  // Video handlers
  const [uploadingVideo, setUploadingVideo] = useState(false);

  const handleAddVideo = async () => {
    if (!newVideoTitle.trim() || !newVideoUrl.trim()) {
      Alert.alert('Error', 'Please fill in title and URL');
      return;
    }

    try {
      const newVid = await difficultConceptsService.createVideo({
        concept_id: conceptId!,
        title: newVideoTitle.trim(),
        video_url: newVideoUrl.trim(),
        video_type: newVideoUrl.includes('youtube') || newVideoUrl.includes('youtu.be') ? 'youtube' : 'upload',
        description: newVideoDescription.trim() || undefined,
      });
      setVideos([...videos, newVid]);
      setNewVideoTitle('');
      setNewVideoUrl('');
      setNewVideoDescription('');
      setShowAddVideo(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to add video');
    }
  };

  const handleDeleteVideo = async (videoId: string) => {
    try {
      await difficultConceptsService.deleteVideo(videoId);
      setVideos(videos.filter(v => v.id !== videoId));
    } catch (error) {
      Alert.alert('Error', 'Failed to delete video');
    }
  };

  const handleUploadVideo = async () => {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please allow access to your media library to upload videos');
      return;
    }

    try {
      // Pick video from gallery
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled || !result.assets[0]) {
        return;
      }

      const video = result.assets[0];
      const fileExt = (video.uri.split('.').pop() || 'mp4').toLowerCase();
      
      // Store video info and show modal for title/caption
      setPendingVideoUri(video.uri);
      setPendingVideoExt(fileExt);
      setUploadVideoTitle('');
      setUploadVideoCaption('');
      setShowVideoUploadModal(true);
    } catch (error) {
      console.error('Pick video error:', error);
      Alert.alert('Error', 'Failed to select video. Please try again.');
    }
  };

  const handleConfirmVideoUpload = async () => {
    if (!pendingVideoUri) return;
    
    if (!uploadVideoTitle.trim()) {
      Alert.alert('Required', 'Please enter a title for the video');
      return;
    }

    setUploadingVideo(true);
    setUploadProgress(0);
    setShowVideoUploadModal(false);

    try {
      // Generate unique filename
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${pendingVideoExt}`;
      const filePath = `concept-videos/${conceptId}/${fileName}`;

      // Map file extension to correct MIME type
      const mimeTypes: Record<string, string> = {
        'mp4': 'video/mp4',
        'mov': 'video/quicktime',
        'm4v': 'video/x-m4v',
        'avi': 'video/x-msvideo',
        'wmv': 'video/x-ms-wmv',
        'webm': 'video/webm',
        'mkv': 'video/x-matroska',
        '3gp': 'video/3gpp',
      };
      const contentType = mimeTypes[pendingVideoExt] || 'video/mp4';

      setUploadProgress(10);

      // Read file and upload to Supabase Storage
      const response = await fetch(pendingVideoUri);
      const blob = await response.blob();
      
      setUploadProgress(40);
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('videos')
        .upload(filePath, blob, {
          contentType: contentType,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      setUploadProgress(80);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('videos')
        .getPublicUrl(filePath);

      console.log('Video uploaded, public URL:', urlData.publicUrl);

      // Create video record with title and caption
      const newVid = await difficultConceptsService.createVideo({
        concept_id: conceptId!,
        title: uploadVideoTitle.trim(),
        video_url: urlData.publicUrl,
        video_type: 'upload',
        description: uploadVideoCaption.trim() || undefined,
      });
      
      setVideos([...videos, newVid]);
      setUploadProgress(100);
      
      // Clear pending state
      setPendingVideoUri(null);
      setPendingVideoExt('mp4');
      setUploadVideoTitle('');
      setUploadVideoCaption('');
      
      Alert.alert('Success', 'Video uploaded successfully!');
    } catch (error: any) {
      console.error('Upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload video. Please try again.');
    } finally {
      setUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  const handleCancelVideoUpload = () => {
    setShowVideoUploadModal(false);
    setPendingVideoUri(null);
    setPendingVideoExt('mp4');
    setUploadVideoTitle('');
    setUploadVideoCaption('');
  };

  // Key point handlers
  const handleAddKeyPoint = async () => {
    if (!newKeyPointText.trim()) {
      Alert.alert('Error', 'Please enter key point text');
      return;
    }

    try {
      const newKP = await difficultConceptsService.createKeyPoint({
        concept_id: conceptId!,
        point_text: newKeyPointText.trim(),
        point_type: newKeyPointType,
      });
      setKeyPoints([...keyPoints, newKP]);
      setNewKeyPointText('');
      setShowAddKeyPoint(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to add key point');
    }
  };

  const handleDeleteKeyPoint = async (kpId: string) => {
    try {
      await difficultConceptsService.deleteKeyPoint(kpId);
      setKeyPoints(keyPoints.filter(k => k.id !== kpId));
    } catch (error) {
      Alert.alert('Error', 'Failed to delete key point');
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

  const allTopics = getAllTopics();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <LinearGradient colors={theme.gradient} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Puzzle size={20} color="#FFFFFF" />
          <Text style={styles.headerTitle}>
            {isCreating ? 'Add Concept' : 'Edit Concept'}
          </Text>
        </View>
        <View style={{ width: 44 }} />
      </LinearGradient>

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Concept Type Toggle */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Concept Type</Text>
              <View style={styles.typeToggle}>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    conceptMode === 'topic' && styles.typeOptionActive,
                  ]}
                  onPress={() => setConceptMode('topic')}
                >
                  <View style={[
                    styles.typeIconWrap,
                    conceptMode === 'topic' && { backgroundColor: '#DBEAFE' },
                  ]}>
                    <Link2 size={20} color={conceptMode === 'topic' ? '#1D4ED8' : '#94A3B8'} />
                  </View>
                  <Text style={[
                    styles.typeLabel,
                    conceptMode === 'topic' && styles.typeLabelActive,
                  ]}>
                    Topic-Based
                  </Text>
                  <Text style={styles.typeDesc}>
                    Linked to syllabus topic
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeOption,
                    conceptMode === 'general' && styles.typeOptionActive,
                  ]}
                  onPress={() => setConceptMode('general')}
                >
                  <View style={[
                    styles.typeIconWrap,
                    conceptMode === 'general' && { backgroundColor: '#FEF3C7' },
                  ]}>
                    <FolderOpen size={20} color={conceptMode === 'general' ? '#D97706' : '#94A3B8'} />
                  </View>
                  <Text style={[
                    styles.typeLabel,
                    conceptMode === 'general' && styles.typeLabelActive,
                  ]}>
                    General
                  </Text>
                  <Text style={styles.typeDesc}>
                    Applies across topics
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Topic Selection (for topic-based) */}
            {conceptMode === 'topic' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Select Syllabus Topic *</Text>
                <TouchableOpacity
                  style={styles.topicSelector}
                  onPress={() => setShowTopicPicker(true)}
                >
                  <BookOpen size={20} color={selectedTopicId ? theme.primary : '#94A3B8'} />
                  <Text style={[
                    styles.topicSelectorText,
                    !selectedTopicId && styles.topicSelectorPlaceholder,
                  ]}>
                    {selectedTopicTitle || 'Choose a topic...'}
                  </Text>
                  <ChevronDown size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            )}

            {/* Category Selection (for general) */}
            {conceptMode === 'general' && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Category *</Text>
                <View style={styles.categoryGrid}>
                  {GENERAL_CONCEPT_CATEGORIES.map(cat => (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.categoryOption,
                        category === cat && { backgroundColor: '#FEF3C7', borderColor: '#D97706' },
                      ]}
                      onPress={() => setCategory(cat)}
                    >
                      <Text style={[
                        styles.categoryText,
                        category === cat && { color: '#D97706', fontWeight: '700' },
                      ]}>
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Basic Info Card */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Basic Information</Text>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Title *</Text>
                <TextInput
                  style={styles.input}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g., Understanding Quadratic Equations"
                  placeholderTextColor={THEME.textSecondary}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Brief description of this concept..."
                  placeholderTextColor={THEME.textSecondary}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Publish Toggle */}
              <TouchableOpacity
                style={[styles.publishToggle, isPublished && styles.publishToggleActive]}
                onPress={() => setIsPublished(!isPublished)}
              >
                <View style={[styles.toggleDot, isPublished && styles.toggleDotActive]} />
                <Text style={[styles.publishText, isPublished && styles.publishTextActive]}>
                  {isPublished ? 'Published' : 'Draft'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Content sections only show for editing */}
            {!isCreating && (
              <>
                {/* Key Points Section */}
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Key Points ({keyPoints.length})</Text>
                    <TouchableOpacity
                      style={styles.addSmallButton}
                      onPress={() => setShowAddKeyPoint(!showAddKeyPoint)}
                    >
                      <Plus size={18} color={theme.primary} />
                    </TouchableOpacity>
                  </View>

                  {showAddKeyPoint && (
                    <View style={styles.addForm}>
                      <View style={styles.optionsRow}>
                        {KEY_POINT_TYPES.map((type) => (
                          <TouchableOpacity
                            key={type.value}
                            style={[
                              styles.typeButton,
                              newKeyPointType === type.value && { backgroundColor: type.bg, borderColor: type.color },
                            ]}
                            onPress={() => setNewKeyPointType(type.value as any)}
                          >
                            <type.icon size={14} color={newKeyPointType === type.value ? type.color : THEME.textSecondary} />
                          </TouchableOpacity>
                        ))}
                      </View>
                      <TextInput
                        style={styles.input}
                        value={newKeyPointText}
                        onChangeText={setNewKeyPointText}
                        placeholder="Enter key point..."
                        placeholderTextColor={THEME.textSecondary}
                      />
                      <View style={styles.addFormActions}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddKeyPoint(false)}>
                          <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.saveSmallButton, { backgroundColor: theme.primary }]} onPress={handleAddKeyPoint}>
                          <Text style={styles.saveSmallButtonText}>Add</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {keyPoints.map((kp) => {
                    const type = KEY_POINT_TYPES.find(t => t.value === kp.point_type) || KEY_POINT_TYPES[0];
                    return (
                      <View key={kp.id} style={[styles.listItem, { backgroundColor: type.bg }]}>
                        <type.icon size={16} color={type.color} />
                        <Text style={[styles.listItemText, { color: type.color }]} numberOfLines={2}>
                          {kp.point_text}
                        </Text>
                        <TouchableOpacity onPress={() => handleDeleteKeyPoint(kp.id)}>
                          <X size={18} color={THEME.danger} />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>

                {/* Videos Section */}
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Videos ({videos.length})</Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        style={[styles.addSmallButton, uploadingVideo && { opacity: 0.5 }]}
                        onPress={handleUploadVideo}
                        disabled={uploadingVideo}
                      >
                        {uploadingVideo ? (
                          <ActivityIndicator size="small" color={theme.primary} />
                        ) : (
                          <Upload size={18} color={theme.primary} />
                        )}
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.addSmallButton}
                        onPress={() => setShowAddVideo(!showAddVideo)}
                      >
                        <Plus size={18} color={theme.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {uploadingVideo && (
                    <View style={styles.uploadingBanner}>
                      <ActivityIndicator size="small" color={theme.primary} />
                      <Text style={styles.uploadingText}>Uploading video...</Text>
                    </View>
                  )}

                  {showAddVideo && (
                    <View style={styles.addForm}>
                      <TextInput
                        style={styles.input}
                        value={newVideoTitle}
                        onChangeText={setNewVideoTitle}
                        placeholder="Video title"
                        placeholderTextColor={THEME.textSecondary}
                      />
                      <View style={styles.urlInputWrap}>
                        <Youtube size={18} color={THEME.textSecondary} />
                        <TextInput
                          style={[styles.input, styles.urlInput]}
                          value={newVideoUrl}
                          onChangeText={setNewVideoUrl}
                          placeholder="YouTube URL or video link"
                          placeholderTextColor={THEME.textSecondary}
                          autoCapitalize="none"
                        />
                      </View>
                      <TextInput
                        style={styles.input}
                        value={newVideoDescription}
                        onChangeText={setNewVideoDescription}
                        placeholder="Description (optional)"
                        placeholderTextColor={THEME.textSecondary}
                      />
                      <View style={styles.addFormActions}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddVideo(false)}>
                          <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.saveSmallButton, { backgroundColor: theme.primary }]} onPress={handleAddVideo}>
                          <Text style={styles.saveSmallButtonText}>Add Video</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {videos.map((video) => (
                    <View key={video.id} style={styles.videoItem}>
                      <View style={styles.videoIcon}>
                        <Video size={18} color={theme.primary} />
                      </View>
                      <View style={styles.videoInfo}>
                        <Text style={styles.videoTitle} numberOfLines={1}>{video.title}</Text>
                        <Text style={styles.videoType}>{video.video_type === 'youtube' ? 'YouTube' : 'Uploaded'}</Text>
                      </View>
                      <TouchableOpacity onPress={() => handleDeleteVideo(video.id)}>
                        <Trash2 size={18} color={THEME.danger} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                {/* Explanations Section */}
                <View style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Written Explanations ({explanations.length})</Text>
                    <TouchableOpacity
                      style={styles.addSmallButton}
                      onPress={() => setShowAddExplanation(!showAddExplanation)}
                    >
                      <Plus size={18} color={theme.primary} />
                    </TouchableOpacity>
                  </View>

                  {showAddExplanation && (
                    <View style={styles.addForm}>
                      <TextInput
                        style={styles.input}
                        value={newExplanationTitle}
                        onChangeText={setNewExplanationTitle}
                        placeholder="Section title (e.g., Introduction)"
                        placeholderTextColor={THEME.textSecondary}
                      />
                      <TextInput
                        style={[styles.input, styles.textAreaLarge]}
                        value={newExplanationContent}
                        onChangeText={setNewExplanationContent}
                        placeholder="Write the explanation content here..."
                        placeholderTextColor={THEME.textSecondary}
                        multiline
                        numberOfLines={6}
                        textAlignVertical="top"
                      />
                      <View style={styles.addFormActions}>
                        <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddExplanation(false)}>
                          <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.saveSmallButton, { backgroundColor: theme.primary }]} onPress={handleAddExplanation}>
                          <Text style={styles.saveSmallButtonText}>Add Section</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}

                  {explanations.map((exp, index) => (
                    <View key={exp.id} style={styles.explanationItem}>
                      <View style={styles.explanationNumber}>
                        <Text style={styles.explanationNumberText}>{index + 1}</Text>
                      </View>
                      <View style={styles.explanationInfo}>
                        <Text style={styles.explanationTitle}>{exp.section_title}</Text>
                        <Text style={styles.explanationPreview} numberOfLines={2}>
                          {exp.content}
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => handleDeleteExplanation(exp.id)}>
                        <Trash2 size={18} color={THEME.danger} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Save hint for new concepts */}
            {isCreating && (
              <View style={styles.hintCard}>
                <Lightbulb size={20} color={THEME.warning} />
                <Text style={styles.hintText}>
                  Save the concept first, then you can add videos, explanations, and key points.
                </Text>
              </View>
            )}
          </View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* Save Button */}
        <View style={styles.bottomActions}>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: theme.primary }, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Save size={20} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {isCreating ? 'Create Concept' : 'Save Changes'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Topic Picker Modal */}
      <Modal
        visible={showTopicPicker}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTopicPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Topic</Text>
              <TouchableOpacity onPress={() => setShowTopicPicker(false)}>
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.topicsList}>
              {syllabusYears.map(year => (
                <View key={year.id}>
                  <Text style={styles.yearHeader}>{year.name}</Text>
                  {(year.terms || []).map(term => (
                    <View key={term.id}>
                      <Text style={styles.termHeader}>{term.name}</Text>
                      {(term.topics || []).map(topic => (
                        <TouchableOpacity
                          key={topic.id}
                          style={[
                            styles.topicOption,
                            selectedTopicId === topic.id && styles.topicOptionSelected,
                          ]}
                          onPress={() => selectTopic(topic.id, topic.title)}
                        >
                          <BookOpen size={16} color={selectedTopicId === topic.id ? theme.primary : '#64748B'} />
                          <Text style={[
                            styles.topicOptionText,
                            selectedTopicId === topic.id && { color: theme.primary, fontWeight: '700' },
                          ]}>
                            {topic.title}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ))}
                </View>
              ))}
              {allTopics.length === 0 && (
                <View style={styles.noTopicsMessage}>
                  <Text style={styles.noTopicsText}>No topics found. Add syllabus topics first.</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Video Upload Modal */}
      <Modal
        visible={showVideoUploadModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCancelVideoUpload}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity 
            style={styles.modalDismissArea} 
            activeOpacity={1} 
            onPress={() => {}}
          />
          <View style={[styles.modalContent, styles.videoUploadModal]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <Film size={24} color={theme.primary} />
                <Text style={styles.modalTitle}>Upload Video</Text>
              </View>
              <TouchableOpacity onPress={handleCancelVideoUpload}>
                <X size={24} color="#64748B" />
              </TouchableOpacity>
            </View>
            
            <ScrollView 
              style={styles.videoUploadForm}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.videoPreviewBadge}>
                <Video size={20} color="#10B981" />
                <Text style={styles.videoPreviewText}>Video selected</Text>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Video Title *</Text>
                <TextInput
                  style={styles.input}
                  value={uploadVideoTitle}
                  onChangeText={setUploadVideoTitle}
                  placeholder="Enter a descriptive title for the video"
                  placeholderTextColor={THEME.textSecondary}
                />
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.label}>Caption / Description</Text>
                <TextInput
                  style={[styles.input, styles.captionInput]}
                  value={uploadVideoCaption}
                  onChangeText={setUploadVideoCaption}
                  placeholder="Add a caption to describe what students will learn from this video..."
                  placeholderTextColor={THEME.textSecondary}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {uploadingVideo && (
                <View style={styles.uploadProgressContainer}>
                  <View style={styles.uploadProgressBar}>
                    <View style={[styles.uploadProgressFill, { width: `${uploadProgress}%` }]} />
                  </View>
                  <Text style={styles.uploadProgressText}>Uploading... {uploadProgress}%</Text>
                </View>
              )}
              
              <View style={{ height: 20 }} />
            </ScrollView>
            
            <View style={styles.videoUploadActions}>
              <TouchableOpacity 
                style={styles.cancelUploadBtn} 
                onPress={handleCancelVideoUpload}
                disabled={uploadingVideo}
              >
                <Text style={styles.cancelUploadBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.confirmUploadBtn, { backgroundColor: theme.primary }, uploadingVideo && { opacity: 0.6 }]} 
                onPress={handleConfirmVideoUpload}
                disabled={uploadingVideo}
              >
                {uploadingVideo ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Upload size={18} color="#FFFFFF" />
                    <Text style={styles.confirmUploadBtnText}>Upload Video</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  card: {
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 16,
  },
  typeToggle: {
    flexDirection: 'row',
    gap: 12,
  },
  typeOption: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  typeOptionActive: {
    borderColor: '#1D4ED8',
    backgroundColor: '#F0F9FF',
  },
  typeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: THEME.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  typeLabelActive: {
    color: '#1D4ED8',
  },
  typeDesc: {
    fontSize: 11,
    color: THEME.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  topicSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: THEME.surface,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  topicSelectorText: {
    flex: 1,
    fontSize: 15,
    color: THEME.textPrimary,
  },
  topicSelectorPlaceholder: {
    color: THEME.textSecondary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: THEME.border,
    backgroundColor: THEME.white,
  },
  categoryText: {
    fontSize: 13,
    color: THEME.textSecondary,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
    marginBottom: 8,
  },
  input: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: THEME.textPrimary,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12,
  },
  textAreaLarge: {
    minHeight: 140,
    paddingTop: 12,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: THEME.border,
    backgroundColor: THEME.white,
  },
  optionText: {
    fontSize: 13,
    color: THEME.textSecondary,
    fontWeight: '500',
  },
  typeButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: THEME.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  publishToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: THEME.surface,
  },
  publishToggleActive: {
    backgroundColor: '#DCFCE7',
  },
  toggleDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: THEME.textSecondary,
  },
  toggleDotActive: {
    backgroundColor: '#10B981',
  },
  publishText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  publishTextActive: {
    color: '#166534',
  },
  addSmallButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: THEME.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addForm: {
    backgroundColor: THEME.surface,
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    gap: 12,
  },
  addFormActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  cancelButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cancelButtonText: {
    fontSize: 14,
    color: THEME.textSecondary,
    fontWeight: '600',
  },
  saveSmallButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveSmallButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  urlInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  urlInput: {
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  listItemText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  videoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: THEME.surface,
    marginBottom: 8,
  },
  videoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#DBEAFE',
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
  videoType: {
    fontSize: 12,
    color: THEME.textSecondary,
  },
  explanationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: THEME.surface,
    marginBottom: 8,
  },
  explanationNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: THEME.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  explanationNumberText: {
    fontSize: 13,
    fontWeight: '700',
    color: THEME.primary,
  },
  explanationInfo: {
    flex: 1,
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
    marginBottom: 4,
  },
  explanationPreview: {
    fontSize: 13,
    color: THEME.textSecondary,
    lineHeight: 18,
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEF3C7',
    padding: 16,
    borderRadius: 12,
  },
  hintText: {
    flex: 1,
    fontSize: 14,
    color: '#92400E',
    lineHeight: 20,
  },
  bottomActions: {
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    backgroundColor: THEME.white,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    gap: 10,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: THEME.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  topicsList: {
    padding: 16,
  },
  yearHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginTop: 12,
    marginBottom: 8,
  },
  termHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textSecondary,
    marginTop: 8,
    marginBottom: 4,
    marginLeft: 8,
  },
  topicOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    marginLeft: 16,
    borderRadius: 10,
    marginBottom: 4,
  },
  topicOptionSelected: {
    backgroundColor: THEME.primaryBg,
  },
  topicOptionText: {
    flex: 1,
    fontSize: 14,
    color: THEME.textPrimary,
  },
  noTopicsMessage: {
    padding: 40,
    alignItems: 'center',
  },
  noTopicsText: {
    fontSize: 14,
    color: THEME.textSecondary,
    textAlign: 'center',
  },
  uploadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: THEME.primaryBg,
    borderRadius: 10,
    marginBottom: 12,
  },
  uploadingText: {
    fontSize: 14,
    color: THEME.primary,
    fontWeight: '500',
  },
  // Video Upload Modal Styles
  videoUploadModal: {
    maxHeight: '70%',
    marginTop: 'auto',
  },
  modalDismissArea: {
    flex: 1,
  },
  modalTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  videoUploadForm: {
    padding: 20,
    maxHeight: 300,
  },
  videoPreviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  videoPreviewText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#059669',
  },
  captionInput: {
    height: 100,
    paddingTop: 12,
  },
  uploadProgressContainer: {
    marginTop: 16,
  },
  uploadProgressBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  uploadProgressFill: {
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 3,
  },
  uploadProgressText: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  videoUploadActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingTop: 0,
  },
  cancelUploadBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: THEME.border,
    alignItems: 'center',
  },
  cancelUploadBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: THEME.textSecondary,
  },
  confirmUploadBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  confirmUploadBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
