import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
  Linking,
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
} from 'react-native';
import { Search, Play, Clock, Eye, Filter, X, Check, Plus } from 'lucide-react-native';
import { videoService } from '@/lib/supabase';
import { analyticsService } from '@/lib/analytics';
import { router } from 'expo-router';

interface Video {
  id: string;
  title: string;
  subject: string;
  industrialApplication: string;
  thumbnail: string;
  duration: string;
  views: string;
  youtubeUrl: string;
  description: string;
}


export default function HomeTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [videos, setVideos] = useState<Video[]>([]);
  const [subjects, setSubjects] = useState<string[]>(['All']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (!fetchingRef.current) {
      fetchVideos();
      fetchSubjects();
    }
  }, []);

  const fetchSubjects = async () => {
    try {
      const learningZones = await videoService.getLearningZones();
      const subjectNames = learningZones.map((zone: any) => zone.name);
      
      // Define custom sort order
      const subjectOrder = [
        'All',
        'General',
        'Core Mathematics',
        'Core Science',
        'Physics',
        'Chemistry',
        'Biology',
        'Elective/Add Mathematics'
      ];
      
      // Sort subjects based on custom order
      const sortedSubjects = ['All', ...subjectNames].sort((a, b) => {
        const indexA = subjectOrder.indexOf(a);
        const indexB = subjectOrder.indexOf(b);
        
        // If both subjects are in the custom order, sort by their position
        if (indexA !== -1 && indexB !== -1) {
          return indexA - indexB;
        }
        // If only a is in custom order, it comes first
        if (indexA !== -1) return -1;
        // If only b is in custom order, it comes first
        if (indexB !== -1) return 1;
        // If neither is in custom order, sort alphabetically
        return a.localeCompare(b);
      });
      
      setSubjects(sortedSubjects);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      // Fallback to default subjects if fetch fails
      setSubjects(['All', 'General', 'Core Mathematics', 'Core Science', 'Physics', 'Chemistry', 'Biology']);
    }
  };

  const fetchVideos = async () => {
    if (fetchingRef.current) return;
    
    try {
      fetchingRef.current = true;
      setLoading(true);
      setError(null);
      
      // Check if Supabase is properly configured
      if (!process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY) {
        throw new Error('Supabase configuration is missing. Please check your environment variables.');
      }
      
      const videoData = await videoService.getAllVideos();
      
      // Map Supabase video data to our Video interface
      const mappedVideos: Video[] = videoData.map((video: any) => ({
        id: video.id,
        title: video.title,
        subject: `${video.learning_zones?.name || 'General'} - ${video.resource_categories?.name || 'Educational'}`,
        industrialApplication: video.industrial_application || 'Educational Content',
        thumbnail: video.thumbnail_url || `https://img.youtube.com/vi/${extractVideoId(video.youtube_url)}/maxresdefault.jpg`,
        duration: video.duration || '10:00',
        views: `${video.views || 0}`,
        youtubeUrl: video.youtube_url,
        description: video.description || 'Educational video content',
      }));
      
      setVideos(mappedVideos);
    } catch (error) {
      console.error('Error fetching videos:', error);
      
      let errorMessage = 'Failed to load videos. Please try again.';
      
      if (error instanceof Error) {
        if (error.message.includes('Supabase configuration')) {
          errorMessage = 'Database configuration error. Please contact support.';
        } else if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
          errorMessage = 'Network connection error. Please check your internet connection and try again.';
        } else if (error.message.includes('Missing EXPO_PUBLIC_SUPABASE')) {
          errorMessage = 'Database configuration is missing. Please contact support.';
        }
      }
      
      setError(errorMessage);
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
      setRefreshing(false);
      fetchingRef.current = false;
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchingRef.current = false;
    fetchVideos();
    fetchSubjects();
  }, []);

  const extractVideoId = (url: string): string => {
    if (!url) return '';
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    return match ? match[1] : '';
  };

  const filteredVideos = useMemo(() => {
    return videos.filter(video =>
      (video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
       video.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
       video.industrialApplication.toLowerCase().includes(searchQuery.toLowerCase()) ||
       video.description.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (selectedSubject === 'All' || 
       video.subject.toLowerCase().includes(selectedSubject.toLowerCase()) ||
       video.title.toLowerCase().includes(selectedSubject.toLowerCase()) ||
       video.description.toLowerCase().includes(selectedSubject.toLowerCase()))
    );
  }, [videos, searchQuery, selectedSubject]);

  const handleVideoPress = async (video: Video) => {
    try {
      // Track video activity
      await analyticsService.trackVideoActivity(video.title, video.youtubeUrl, 60, video.id);
      await analyticsService.trackScreenActivity('Home', 'video_watched', 0);
      
      // Open video in YouTube
      await Linking.openURL(video.youtubeUrl);
    } catch (error) {
      console.error('Error opening video:', error);
      Alert.alert('Error', 'Unable to open video. Please check the video URL.');
    }
  };

  const handleSubjectSelect = (subject: string) => {
    setSelectedSubject(subject);
    setShowFilterModal(false);
  };

  const renderFilterModal = () => (
    <Modal
      visible={showFilterModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowFilterModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter by Subject</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowFilterModal(false)}
            >
              <X size={24} color="#8E8E93" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.subjectsList}>
            {subjects.map((subject) => (
              <TouchableOpacity
                key={subject}
                style={[
                  styles.subjectOption,
                  selectedSubject === subject && styles.selectedSubjectOption
                ]}
                onPress={() => handleSubjectSelect(subject)}
              >
                <Text style={[
                  styles.subjectOptionText,
                  selectedSubject === subject && styles.selectedSubjectOptionText
                ]}>
                  {subject}
                </Text>
                {selectedSubject === subject && (
                  <Check size={20} color="#22592d" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderVideoItem = useCallback(({ item }: { item: Video }) => (
    <TouchableOpacity
      style={styles.videoCard}
      onPress={() => handleVideoPress(item)}
    >
      <View style={styles.thumbnailContainer}>
        <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} />
        <View style={styles.playOverlay}>
          <Play size={24} color="#FFFFFF" fill="#FFFFFF" />
        </View>
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{item.duration}</Text>
        </View>
      </View>
      
      <View style={styles.videoInfo}>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {item.title}
        </Text>
        
        <View style={styles.subjectContainer}>
          <View style={styles.subjectBadge}>
            <Text style={styles.subjectText}>{item.subject}</Text>
          </View>
        </View>
        
        <Text style={styles.applicationText} numberOfLines={1}>
          Industrial Use: {item.industrialApplication}
        </Text>
        
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>
        
        <View style={styles.videoStats}>
          <View style={styles.statItem}>
            <Eye size={14} color="#8E8E93" />
            <Text style={styles.statText}>{item.views} views</Text>
          </View>
          <View style={styles.statItem}>
            <Clock size={14} color="#8E8E93" />
            <Text style={styles.statText}>{item.duration}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  ), []);

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <Play size={48} color="#8E8E93" />
      <Text style={styles.emptyTitle}>No videos found</Text>
      <Text style={styles.emptyText}>
        {searchQuery || selectedSubject !== 'All' ? 'Try adjusting your search terms or filters' : 'Videos will appear here when added through the admin panel'}
      </Text>
    </View>
  );

  // Memoize the list header to prevent re-renders that cause TextInput to lose focus
  const ListHeaderComponent = useCallback(() => (
    <>
      <View style={styles.greenHeaderSection}>
        <View style={[styles.header, styles.headerWithSafeArea]}>
          <View style={styles.headerRow}>
            <View style={styles.headerTitleContainer}>
              <Text style={styles.title}>Ceduaid School</Text>
              <Text style={styles.subtitle}>Science & Math in Industry</Text>
            </View>
            <TouchableOpacity 
              style={styles.addVideoButton}
              onPress={() => router.push('/admin/add-video')}
              activeOpacity={0.8}
            >
              <Plus size={22} color="#22592d" strokeWidth={2.5} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Search size={20} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search videos, subjects, or applications..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#8E8E93"
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            blurOnSubmit={false}
          />
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Filter size={20} color="#22592d" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>
            {filteredVideos.length} educational videos • {selectedSubject !== 'All' ? `${selectedSubject} • ` : ''}Real-world applications
          </Text>
        </View>
      </View>

      <View style={styles.contentSpacer} />
    </>
  ), [searchQuery, setSearchQuery, filteredVideos.length, selectedSubject]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Ceduaid School</Text>
          <Text style={styles.subtitle}>Science & Math in Industry</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading educational videos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Ceduaid School</Text>
          <Text style={styles.subtitle}>Science & Math in Industry</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchVideos}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={filteredVideos}
        renderItem={renderVideoItem}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={ListHeaderComponent}
        style={styles.videoList}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.videoListContent}
        ListEmptyComponent={renderEmptyComponent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        removeClippedSubviews={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFFFFF"
            colors={['#FFFFFF']}
            progressBackgroundColor="#22592d"
            progressViewOffset={50}
          />
        }
      />
      
      {renderFilterModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#22592d',
  },
  greenHeaderSection: {
    backgroundColor: '#22592d',
    paddingBottom: 20,
    marginTop: -150,
    paddingTop: 150,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  headerWithSafeArea: {
    paddingTop: 32,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitleContainer: {
    flex: 1,
  },
  addVideoButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
    paddingHorizontal: 16,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
  },
  filterButton: {
    padding: 12,
    marginLeft: 8,
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 0,
  },
  statsText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  videoList: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  videoListContent: {
    paddingBottom: 20,
  },
  contentSpacer: {
    height: 20,
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  videoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 0,
    marginHorizontal: 0,
    marginBottom: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    overflow: 'hidden',
  },
  thumbnailContainer: {
    position: 'relative',
    height: 200,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F2F2F7',
  },
  playOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  videoInfo: {
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  videoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
    lineHeight: 24,
  },
  subjectContainer: {
    marginBottom: 8,
  },
  subjectBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#22592d15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22592d',
  },
  applicationText: {
    fontSize: 14,
    color: '#38A169',
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 12,
  },
  videoStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#C53030',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 22,
  },
  retryButton: {
    backgroundColor: '#22592d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '85%',
    maxWidth: 400,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subjectsList: {
    padding: 20,
  },
  subjectOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F8F9FA',
  },
  selectedSubjectOption: {
    backgroundColor: '#22592d15',
    borderWidth: 1,
    borderColor: '#22592d',
  },
  subjectOptionText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  selectedSubjectOptionText: {
    color: '#22592d',
    fontWeight: '600',
  },
});