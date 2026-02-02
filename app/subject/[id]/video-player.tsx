import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import { Paths, File } from 'expo-file-system';
import Slider from '@react-native-community/slider';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  Maximize2,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Download,
} from 'lucide-react-native';

const { width } = Dimensions.get('window');
const VIDEO_HEIGHT = width * 9 / 16;

export default function VideoPlayerScreen() {
  const { videoUrl, videoTitle, videoDescription } = useLocalSearchParams<{
    videoUrl: string;
    videoTitle: string;
    videoDescription?: string;
  }>();

  const videoRef = useRef<Video>(null);
  const [status, setStatus] = useState<AVPlaybackStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [localVideoUri, setLocalVideoUri] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Decode the URL if it was encoded
  const decodedUrl = videoUrl ? decodeURIComponent(videoUrl) : '';

  // Download video to local cache for reliable playback on iOS
  useEffect(() => {
    if (!decodedUrl) return;

    const downloadVideo = async () => {
      try {
        setIsDownloading(true);
        setDownloadProgress(0);
        setError(null);
        
        // Generate a local filename from the URL
        const urlParts = decodedUrl.split('/');
        const fileName = urlParts[urlParts.length - 1] || 'video.mp4';
        const cacheFile = new File(Paths.cache, fileName);
        
        // Check if already cached
        if (cacheFile.exists) {
          console.log('Video already cached:', cacheFile.uri);
          setLocalVideoUri(cacheFile.uri);
          setIsDownloading(false);
          return;
        }

        console.log('Downloading video from:', decodedUrl);
        setDownloadProgress(10);
        
        // Download using fetch
        const response = await fetch(decodedUrl);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        setDownloadProgress(50);
        const blob = await response.blob();
        
        setDownloadProgress(80);
        const arrayBuffer = await blob.arrayBuffer();
        await cacheFile.write(new Uint8Array(arrayBuffer));
        
        console.log('Video downloaded to:', cacheFile.uri);
        setDownloadProgress(100);
        setLocalVideoUri(cacheFile.uri);
      } catch (err) {
        console.error('Download error:', err);
        setError('Failed to download video. Please check your connection.');
      } finally {
        setIsDownloading(false);
      }
    };

    downloadVideo();
  }, [decodedUrl]);

  // Derived state from playback status
  const isPlaying = status?.isLoaded && status.isPlaying;
  const isBuffering = status?.isLoaded && status.isBuffering;
  const duration = status?.isLoaded ? status.durationMillis || 0 : 0;
  const currentTime = status?.isLoaded ? status.positionMillis || 0 : 0;

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlaybackStatusUpdate = (playbackStatus: AVPlaybackStatus) => {
    setStatus(playbackStatus);
    
    if (playbackStatus.isLoaded) {
      setIsLoading(false);
      setError(null);
    }
  };

  const handleVideoError = (err: string) => {
    console.error('Video Error:', err);
    setError('Failed to load video. Please check your connection.');
    setIsLoading(false);
  };

  const handleVideoLoad = () => {
    console.log('Video loaded successfully');
    setIsLoading(false);
    setError(null);
  };

  const handlePlayPause = async () => {
    if (!videoRef.current) return;
    
    if (isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
    resetControlsTimeout();
  };

  const handleSeek = async (value: number) => {
    if (videoRef.current) {
      await videoRef.current.setPositionAsync(value);
    }
    resetControlsTimeout();
  };

  const handleSkipBackward = async () => {
    const newTime = Math.max(0, currentTime - 10000);
    await handleSeek(newTime);
  };

  const handleSkipForward = async () => {
    const newTime = Math.min(duration, currentTime + 10000);
    await handleSeek(newTime);
  };

  const handleReplay = async () => {
    if (videoRef.current) {
      await videoRef.current.setPositionAsync(0);
      await videoRef.current.playAsync();
    }
  };

  const handleToggleMute = async () => {
    if (videoRef.current) {
      await videoRef.current.setIsMutedAsync(!isMuted);
      setIsMuted(!isMuted);
    }
  };

  const handleFullscreen = async () => {
    if (videoRef.current) {
      await videoRef.current.presentFullscreenPlayer();
    }
  };

  const handleClose = () => {
    if (videoRef.current) {
      videoRef.current.pauseAsync();
    }
    router.back();
  };

  const toggleControls = () => {
    setShowControls(!showControls);
    if (!showControls) {
      resetControlsTimeout();
    }
  };

  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    setShowControls(true);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) {
        setShowControls(false);
      }
    }, 3000);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  if (!videoUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>Video not found</Text>
          <TouchableOpacity style={styles.actionBtn} onPress={handleClose}>
            <Text style={styles.actionBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const progress = duration > 0 ? currentTime / duration : 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.headerBtn} onPress={handleClose}>
          <ArrowLeft size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {videoTitle || 'Video'}
        </Text>
        <TouchableOpacity style={styles.headerBtn} onPress={handleFullscreen}>
          <Maximize2 size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      {/* Video Container */}
      <TouchableOpacity 
        activeOpacity={1} 
        style={styles.videoContainer}
        onPress={toggleControls}
      >
        {localVideoUri ? (
          <Video
            ref={videoRef}
            source={{ uri: localVideoUri }}
            style={styles.video}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay
            isLooping={false}
            isMuted={isMuted}
            onPlaybackStatusUpdate={handlePlaybackStatusUpdate}
            onLoad={handleVideoLoad}
            onError={(e) => handleVideoError(String(e))}
            useNativeControls={false}
          />
        ) : null}

        {/* Downloading Overlay */}
        {isDownloading && (
          <View style={styles.overlay}>
            <Download size={40} color="#F59E0B" />
            <Text style={styles.overlayText}>Downloading video...</Text>
            <Text style={styles.progressPercent}>{downloadProgress}%</Text>
            <View style={styles.downloadProgressBar}>
              <View style={[styles.downloadProgressFill, { width: `${downloadProgress}%` }]} />
            </View>
          </View>
        )}

        {/* Loading Overlay */}
        {!isDownloading && (isLoading || isBuffering) && !error && localVideoUri && (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color="#F59E0B" />
            <Text style={styles.overlayText}>
              {isLoading ? 'Loading...' : 'Buffering...'}
            </Text>
          </View>
        )}

        {/* Error Overlay */}
        {error && (
          <View style={styles.overlay}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.actionBtn} onPress={handleReplay}>
              <RotateCcw size={18} color="#FFF" />
              <Text style={styles.actionBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Controls Overlay */}
        {showControls && !isLoading && !error && (
          <View style={styles.controlsOverlay}>
            {/* Center Controls */}
            <View style={styles.centerControls}>
              <TouchableOpacity 
                style={styles.controlBtn} 
                onPress={handleSkipBackward}
              >
                <SkipBack size={28} color="#FFF" fill="#FFF" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.playPauseBtn} 
                onPress={handlePlayPause}
              >
                {isPlaying ? (
                  <Pause size={36} color="#FFF" fill="#FFF" />
                ) : (
                  <Play size={36} color="#FFF" fill="#FFF" />
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.controlBtn} 
                onPress={handleSkipForward}
              >
                <SkipForward size={28} color="#FFF" fill="#FFF" />
              </TouchableOpacity>
            </View>

            {/* Bottom Controls */}
            <View style={styles.bottomControls}>
              <Text style={styles.timeText}>{formatTime(currentTime)}</Text>
              
              <View style={styles.sliderContainer}>
                <Slider
                  style={styles.slider}
                  value={currentTime}
                  minimumValue={0}
                  maximumValue={duration || 1}
                  minimumTrackTintColor="#F59E0B"
                  maximumTrackTintColor="rgba(255,255,255,0.3)"
                  thumbTintColor="#F59E0B"
                  onSlidingComplete={handleSeek}
                />
              </View>
              
              <Text style={styles.timeText}>{formatTime(duration)}</Text>
              
              <TouchableOpacity 
                style={styles.volumeBtn} 
                onPress={handleToggleMute}
              >
                {isMuted ? (
                  <VolumeX size={20} color="#FFF" />
                ) : (
                  <Volume2 size={20} color="#FFF" />
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </TouchableOpacity>

      {/* Video Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.videoTitle}>{videoTitle}</Text>
        {videoDescription && (
          <Text style={styles.videoDescription}>{videoDescription}</Text>
        )}
        
        {/* Progress Bar */}
        <View style={styles.progressInfo}>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressText}>
            {Math.round(progress * 100)}% watched
          </Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity style={styles.quickAction} onPress={handleReplay}>
          <RotateCcw size={20} color="#94A3B8" />
          <Text style={styles.quickActionText}>Replay</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: '#000',
  },
  headerBtn: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
    textAlign: 'center',
    marginHorizontal: 8,
  },
  videoContainer: {
    width: width,
    height: VIDEO_HEIGHT,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    gap: 16,
  },
  overlayText: {
    fontSize: 14,
    color: '#FFF',
    marginTop: 8,
  },
  controlsOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
  },
  centerControls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  controlBtn: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playPauseBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(245, 158, 11, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 8,
  },
  timeText: {
    fontSize: 12,
    color: '#FFF',
    fontWeight: '500',
    minWidth: 40,
  },
  sliderContainer: {
    flex: 1,
    height: 40,
    justifyContent: 'center',
  },
  slider: {
    width: '100%',
    height: 40,
  },
  volumeBtn: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F59E0B',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  actionBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  infoContainer: {
    padding: 20,
    backgroundColor: '#111',
    flex: 1,
  },
  videoTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFF',
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 22,
    marginBottom: 20,
  },
  progressInfo: {
    marginTop: 16,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#111',
    borderTopWidth: 1,
    borderTopColor: '#222',
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#1F2937',
    borderRadius: 20,
  },
  quickActionText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F59E0B',
    marginTop: 8,
  },
  downloadProgressBar: {
    width: 200,
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    marginTop: 12,
    overflow: 'hidden',
  },
  downloadProgressFill: {
    height: '100%',
    backgroundColor: '#F59E0B',
    borderRadius: 3,
  },
});
