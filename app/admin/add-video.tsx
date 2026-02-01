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
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { 
  ArrowLeft, 
  Video, 
  Link as LinkIcon, 
  FileText, 
  Tag, 
  Briefcase,
  Clock,
  Image as ImageIcon,
  Check,
  ChevronDown,
  X,
  Play,
  Upload,
  Youtube,
  Smartphone,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { supabase, videoService } from '@/lib/supabase';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';

interface LearningZone {
  id: string;
  name: string;
}

interface ResourceCategory {
  id: string;
  name: string;
}

export default function AddVideoScreen() {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [learningZones, setLearningZones] = useState<LearningZone[]>([]);
  const [resourceCategories, setResourceCategories] = useState<ResourceCategory[]>([]);
  
  // Upload mode: 'youtube' or 'device'
  const [uploadMode, setUploadMode] = useState<'youtube' | 'device'>('youtube');
  
  // Form fields
  const [title, setTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [industrialApplication, setIndustrialApplication] = useState('');
  const [selectedZone, setSelectedZone] = useState<LearningZone | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | null>(null);
  const [showZoneDropdown, setShowZoneDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  
  // Device upload fields
  const [selectedVideoFile, setSelectedVideoFile] = useState<any>(null);
  const [uploadedVideoUrl, setUploadedVideoUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Derived state
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchDropdownData();
  }, []);

  useEffect(() => {
    // Auto-generate thumbnail from YouTube URL
    if (youtubeUrl) {
      const videoId = extractVideoId(youtubeUrl);
      if (videoId) {
        setThumbnailUrl(`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
      } else {
        setThumbnailUrl(null);
      }
    } else {
      setThumbnailUrl(null);
    }
  }, [youtubeUrl]);

  const fetchDropdownData = async () => {
    setLoading(true);
    try {
      // Fetch learning zones
      const zones = await videoService.getLearningZones();
      setLearningZones(zones);
      
      // Fetch resource categories
      const { data: categories, error } = await supabase
        .from('resource_categories')
        .select('*')
        .eq('is_active', true)
        .order('name', { ascending: true });
      
      if (!error && categories) {
        setResourceCategories(categories);
      }
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    } finally {
      setLoading(false);
    }
  };

  const extractVideoId = (url: string): string => {
    if (!url) return '';
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    return match ? match[1] : '';
  };

  const pickVideoFromDevice = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'video/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return;
      }

      const video = result.assets[0];
      
      // Check file size (limit to 100MB)
      if (video.size && video.size > 100 * 1024 * 1024) {
        Alert.alert('File Too Large', 'Please select a video smaller than 100MB');
        return;
      }

      setSelectedVideoFile(video);
      setThumbnailUrl(null); // Clear YouTube thumbnail
      
      // Auto-fill title from filename if empty
      if (!title) {
        const fileName = video.name.replace(/\.[^/.]+$/, ''); // Remove extension
        setTitle(fileName);
      }
    } catch (error) {
      console.error('Error picking video:', error);
      Alert.alert('Error', 'Failed to select video file');
    }
  };

  const uploadVideoToSupabase = async (): Promise<string | null> => {
    if (!selectedVideoFile) return null;

    setUploading(true);
    setUploadProgress(0);

    try {
      // Read file as base64
      const fileUri = selectedVideoFile.uri;
      const fileName = `${Date.now()}-${selectedVideoFile.name}`;
      const filePath = `videos/${fileName}`;

      // For React Native, we need to upload using fetch or XMLHttpRequest
      const fileInfo = await FileSystem.getInfoAsync(fileUri);
      if (!fileInfo.exists) {
        throw new Error('File does not exist');
      }

      // Read file as base64
      const base64 = await FileSystem.readAsStringAsync(fileUri, {
        encoding: 'base64',
      });

      // Convert base64 to blob for upload
      const byteCharacters = atob(base64);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: selectedVideoFile.mimeType || 'video/mp4' });

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('educational-videos')
        .upload(filePath, blob, {
          contentType: selectedVideoFile.mimeType || 'video/mp4',
          upsert: false,
        });

      if (error) throw error;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('educational-videos')
        .getPublicUrl(filePath);

      setUploadProgress(100);
      return urlData.publicUrl;
    } catch (error) {
      console.error('Error uploading video:', error);
      Alert.alert('Upload Failed', 'Could not upload video. Please try again.');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const validateForm = (): boolean => {
    if (!title.trim()) {
      Alert.alert('Validation Error', 'Please enter a video title');
      return false;
    }
    
    if (uploadMode === 'youtube') {
      if (!youtubeUrl.trim()) {
        Alert.alert('Validation Error', 'Please enter a YouTube URL');
        return false;
      }
      if (!extractVideoId(youtubeUrl)) {
        Alert.alert('Validation Error', 'Please enter a valid YouTube URL');
        return false;
      }
    } else {
      if (!selectedVideoFile && !uploadedVideoUrl) {
        Alert.alert('Validation Error', 'Please select a video file');
        return false;
      }
    }
    
    if (!description.trim()) {
      Alert.alert('Validation Error', 'Please enter a description');
      return false;
    }
    if (!selectedZone) {
      Alert.alert('Validation Error', 'Please select a subject/learning zone');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      let videoUrl = '';
      let thumbnail = '';

      if (uploadMode === 'youtube') {
        // YouTube upload
        videoUrl = youtubeUrl.trim();
        const videoId = extractVideoId(youtubeUrl);
        thumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
      } else {
        // Device upload
        let uploadUrl = uploadedVideoUrl;
        
        // Upload if not already uploaded
        if (!uploadUrl && selectedVideoFile) {
          uploadUrl = await uploadVideoToSupabase();
          if (!uploadUrl) {
            throw new Error('Failed to upload video');
          }
          setUploadedVideoUrl(uploadUrl);
        }
        
        videoUrl = uploadUrl || '';
        // For device uploads, we could generate a thumbnail later or use a default
        thumbnail = 'https://via.placeholder.com/640x360/22592d/FFFFFF?text=Video';
      }

      const { data, error } = await supabase
        .from('videos')
        .insert({
          title: title.trim(),
          youtube_url: uploadMode === 'youtube' ? videoUrl : null,
          video_url: uploadMode === 'device' ? videoUrl : null,
          description: description.trim(),
          duration: duration.trim() || '10:00',
          industrial_application: industrialApplication.trim() || 'Educational Content',
          thumbnail_url: thumbnail,
          learning_zone_id: selectedZone?.id,
          resource_category_id: selectedCategory?.id || null,
          is_published: true,
          views: 0,
          published_at: new Date().toISOString(),
          upload_type: uploadMode,
        })
        .select()
        .single();

      if (error) throw error;

      Alert.alert(
        'Success!',
        'Video has been added successfully.',
        [
          {
            text: 'Add Another',
            onPress: () => resetForm(),
          },
          {
            text: 'Go Back',
            onPress: () => router.back(),
            style: 'default',
          },
        ]
      );
    } catch (error) {
      console.error('Error adding video:', error);
      Alert.alert('Error', 'Failed to add video. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTitle('');
    setYoutubeUrl('');
    setDescription('');
    setDuration('');
    setIndustrialApplication('');
    setSelectedZone(null);
    setSelectedCategory(null);
    setThumbnailUrl(null);
    setSelectedVideoFile(null);
    setUploadedVideoUrl(null);
    setUploadProgress(0);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <LinearGradient
          colors={['#22592d', '#1a4423']}
          style={styles.headerGradient}
        >
          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Add New Video</Text>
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
      <LinearGradient
        colors={['#22592d', '#1a4423']}
        style={styles.headerGradient}
      >
        <View style={styles.headerNav}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Video</Text>
          <View style={{ width: 44 }} />
        </View>
      </LinearGradient>

      <KeyboardAvoidingView 
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            {/* Upload Mode Toggle */}
            <View style={styles.modeToggleContainer}>
              <TouchableOpacity
                style={[
                  styles.modeToggleButton,
                  uploadMode === 'youtube' && styles.modeToggleButtonActive,
                ]}
                onPress={() => setUploadMode('youtube')}
              >
                <Youtube size={20} color={uploadMode === 'youtube' ? '#FFFFFF' : '#8E8E93'} />
                <Text
                  style={[
                    styles.modeToggleText,
                    uploadMode === 'youtube' && styles.modeToggleTextActive,
                  ]}
                >
                  YouTube Link
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.modeToggleButton,
                  uploadMode === 'device' && styles.modeToggleButtonActive,
                ]}
                onPress={() => setUploadMode('device')}
              >
                <Smartphone size={20} color={uploadMode === 'device' ? '#FFFFFF' : '#8E8E93'} />
                <Text
                  style={[
                    styles.modeToggleText,
                    uploadMode === 'device' && styles.modeToggleTextActive,
                  ]}
                >
                  Upload from Device
                </Text>
              </TouchableOpacity>
            </View>

            {/* Thumbnail Preview */}
            {thumbnailUrl && uploadMode === 'youtube' && (
              <View style={styles.thumbnailPreview}>
                <Image source={{ uri: thumbnailUrl }} style={styles.thumbnailImage} />
                <View style={styles.thumbnailOverlay}>
                  <View style={styles.playIconContainer}>
                    <Play size={32} color="#FFFFFF" fill="#FFFFFF" />
                  </View>
                </View>
                <View style={styles.thumbnailBadge}>
                  <ImageIcon size={14} color="#22592d" />
                  <Text style={styles.thumbnailBadgeText}>Auto-generated thumbnail</Text>
                </View>
              </View>
            )}

            {/* Selected Video File Preview */}
            {selectedVideoFile && uploadMode === 'device' && (
              <View style={styles.filePreview}>
                <View style={styles.filePreviewHeader}>
                  <Video size={24} color="#22592d" />
                  <View style={styles.filePreviewInfo}>
                    <Text style={styles.filePreviewName} numberOfLines={1}>
                      {selectedVideoFile.name}
                    </Text>
                    <Text style={styles.filePreviewSize}>
                      {(selectedVideoFile.size / (1024 * 1024)).toFixed(2)} MB
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setSelectedVideoFile(null)}
                    style={styles.removeFileButton}
                  >
                    <X size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
                {uploading && (
                  <View style={styles.uploadProgressContainer}>
                    <View style={styles.uploadProgressBar}>
                      <View
                        style={[
                          styles.uploadProgressFill,
                          { width: `${uploadProgress}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.uploadProgressText}>
                      Uploading... {uploadProgress}%
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Video Title */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabel}>
                <Video size={18} color="#22592d" />
                <Text style={styles.labelText}>Video Title *</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Enter video title"
                value={title}
                onChangeText={setTitle}
                placeholderTextColor="#8E8E93"
              />
            </View>

            {/* YouTube URL or Device Upload */}
            {uploadMode === 'youtube' ? (
              <View style={styles.inputGroup}>
                <View style={styles.inputLabel}>
                  <LinkIcon size={18} color="#22592d" />
                  <Text style={styles.labelText}>YouTube URL *</Text>
                </View>
                <TextInput
                  style={styles.input}
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChangeText={setYoutubeUrl}
                  placeholderTextColor="#8E8E93"
                  autoCapitalize="none"
                  keyboardType="url"
                />
              </View>
            ) : (
              <View style={styles.inputGroup}>
                <View style={styles.inputLabel}>
                  <Upload size={18} color="#22592d" />
                  <Text style={styles.labelText}>Video File *</Text>
                </View>
                <TouchableOpacity
                  style={styles.uploadButton}
                  onPress={pickVideoFromDevice}
                  disabled={uploading}
                >
                  <Upload size={20} color="#22592d" />
                  <Text style={styles.uploadButtonText}>
                    {selectedVideoFile ? 'Change Video' : 'Select Video from Device'}
                  </Text>
                </TouchableOpacity>
                <Text style={styles.uploadHint}>Max file size: 100MB</Text>
              </View>
            )}

            {/* Description */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabel}>
                <FileText size={18} color="#22592d" />
                <Text style={styles.labelText}>Description *</Text>
              </View>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter video description"
                value={description}
                onChangeText={setDescription}
                placeholderTextColor="#8E8E93"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            {/* Duration */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabel}>
                <Clock size={18} color="#22592d" />
                <Text style={styles.labelText}>Duration</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="e.g., 10:30"
                value={duration}
                onChangeText={setDuration}
                placeholderTextColor="#8E8E93"
              />
            </View>

            {/* Industrial Application */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabel}>
                <Briefcase size={18} color="#22592d" />
                <Text style={styles.labelText}>Industrial Application</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="e.g., Engineering, Medicine, Agriculture"
                value={industrialApplication}
                onChangeText={setIndustrialApplication}
                placeholderTextColor="#8E8E93"
              />
            </View>

            {/* Subject/Learning Zone Dropdown */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabel}>
                <Tag size={18} color="#22592d" />
                <Text style={styles.labelText}>Subject/Learning Zone *</Text>
              </View>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => {
                  setShowZoneDropdown(!showZoneDropdown);
                  setShowCategoryDropdown(false);
                }}
              >
                <Text style={[
                  styles.dropdownText,
                  !selectedZone && styles.dropdownPlaceholder
                ]}>
                  {selectedZone?.name || 'Select a subject'}
                </Text>
                <ChevronDown size={20} color="#8E8E93" />
              </TouchableOpacity>
              
              {showZoneDropdown && (
                <View style={styles.dropdownList}>
                  {learningZones.map((zone) => (
                    <TouchableOpacity
                      key={zone.id}
                      style={[
                        styles.dropdownItem,
                        selectedZone?.id === zone.id && styles.dropdownItemSelected
                      ]}
                      onPress={() => {
                        setSelectedZone(zone);
                        setShowZoneDropdown(false);
                      }}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        selectedZone?.id === zone.id && styles.dropdownItemTextSelected
                      ]}>
                        {zone.name}
                      </Text>
                      {selectedZone?.id === zone.id && (
                        <Check size={18} color="#22592d" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Resource Category Dropdown */}
            <View style={styles.inputGroup}>
              <View style={styles.inputLabel}>
                <Tag size={18} color="#22592d" />
                <Text style={styles.labelText}>Resource Category</Text>
              </View>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => {
                  setShowCategoryDropdown(!showCategoryDropdown);
                  setShowZoneDropdown(false);
                }}
              >
                <Text style={[
                  styles.dropdownText,
                  !selectedCategory && styles.dropdownPlaceholder
                ]}>
                  {selectedCategory?.name || 'Select a category (optional)'}
                </Text>
                <ChevronDown size={20} color="#8E8E93" />
              </TouchableOpacity>
              
              {showCategoryDropdown && (
                <View style={styles.dropdownList}>
                  <TouchableOpacity
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedCategory(null);
                      setShowCategoryDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>None</Text>
                  </TouchableOpacity>
                  {resourceCategories.map((category) => (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.dropdownItem,
                        selectedCategory?.id === category.id && styles.dropdownItemSelected
                      ]}
                      onPress={() => {
                        setSelectedCategory(category);
                        setShowCategoryDropdown(false);
                      }}
                    >
                      <Text style={[
                        styles.dropdownItemText,
                        selectedCategory?.id === category.id && styles.dropdownItemTextSelected
                      ]}>
                        {category.name}
                      </Text>
                      {selectedCategory?.id === category.id && (
                        <Check size={18} color="#22592d" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={submitting}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={submitting ? ['#8E8E93', '#8E8E93'] : ['#22592d', '#1a4423']}
                style={styles.submitButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Video size={20} color="#FFFFFF" />
                    <Text style={styles.submitButtonText}>Add Video</Text>
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Reset Button */}
            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetForm}
              activeOpacity={0.7}
            >
              <X size={18} color="#8E8E93" />
              <Text style={styles.resetButtonText}>Clear Form</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  modeToggleContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  modeToggleButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  modeToggleButtonActive: {
    backgroundColor: '#22592d',
  },
  modeToggleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8E8E93',
  },
  modeToggleTextActive: {
    color: '#FFFFFF',
  },
  filePreview: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  filePreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filePreviewInfo: {
    flex: 1,
  },
  filePreviewName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  filePreviewSize: {
    fontSize: 13,
    color: '#8E8E93',
  },
  removeFileButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadProgressContainer: {
    marginTop: 12,
  },
  uploadProgressBar: {
    height: 6,
    backgroundColor: '#E5E5EA',
    borderRadius: 3,
    overflow: 'hidden',
  },
  uploadProgressFill: {
    height: '100%',
    backgroundColor: '#22592d',
    borderRadius: 3,
  },
  uploadProgressText: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 6,
    textAlign: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#22592d',
    borderStyle: 'dashed',
  },
  uploadButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#22592d',
  },
  uploadHint: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 8,
    textAlign: 'center',
  },
  thumbnailPreview: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    backgroundColor: '#1A1A1A',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  thumbnailOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(34, 89, 45, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  thumbnailBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22592d',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  labelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  textArea: {
    minHeight: 100,
    paddingTop: 14,
  },
  dropdown: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  dropdownText: {
    fontSize: 16,
    color: '#1A1A1A',
  },
  dropdownPlaceholder: {
    color: '#8E8E93',
  },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  dropdownItemSelected: {
    backgroundColor: '#E8F5E9',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#1A1A1A',
  },
  dropdownItemTextSelected: {
    color: '#22592d',
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 12,
    borderRadius: 14,
    overflow: 'hidden',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  submitButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 12,
    gap: 8,
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#8E8E93',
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
});
