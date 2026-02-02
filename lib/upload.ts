/**
 * Video/Image Upload Utility
 * Uses base64 encoding for reliable mobile uploads
 * Includes thumbnail generation
 * 
 * NOTE: For Expo Go, video compression requires using the ImagePicker's
 * videoQuality setting when RECORDING. For gallery videos, they upload as-is.
 * For true compression, you need a development build with react-native-compressor.
 */

import { supabase } from './supabase';
import * as FileSystem from 'expo-file-system/legacy';
import * as VideoThumbnails from 'expo-video-thumbnails';
import * as ImageManipulator from 'expo-image-manipulator';
import { decode } from 'base64-arraybuffer';

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}

export interface UploadOptions {
  onProgress?: (progress: UploadProgress) => void;
  maxVideoSizeMB?: number;
  bucket?: string;
  retries?: number;
  generateThumbnail?: boolean;
}

export interface UploadResult {
  videoUrl: string;
  thumbnailUrl?: string;
  originalSizeMB: number;
}

const DEFAULT_OPTIONS: UploadOptions = {
  maxVideoSizeMB: 100, // Allow up to 100MB for longer explanations
  bucket: 'question-videos',
  retries: 3,
  generateThumbnail: true,
};

/**
 * Upload with retry logic
 */
async function uploadWithRetry(
  arrayBuffer: ArrayBuffer,
  fileName: string,
  contentType: string,
  bucket: string,
  attempt: number = 1,
  maxRetries: number = 3
): Promise<{ path: string }> {
  try {
    console.log(`☁️ Upload attempt ${attempt}/${maxRetries}`);

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (error) throw error;
    if (!data) throw new Error('No data returned from upload');
    
    return data;

  } catch (error: any) {
    console.error(`❌ Upload attempt ${attempt} failed:`, error.message);

    if (attempt < maxRetries) {
      const delay = Math.pow(2, attempt) * 1000;
      console.log(`⏳ Retrying in ${delay / 1000}s...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return uploadWithRetry(arrayBuffer, fileName, contentType, bucket, attempt + 1, maxRetries);
    }

    throw error;
  }
}

/**
 * Generate thumbnail from video
 */
export async function generateThumbnail(videoUri: string): Promise<string | null> {
  try {
    console.log('🖼️ Generating thumbnail...');
    
    const { uri } = await VideoThumbnails.getThumbnailAsync(videoUri, {
      time: 1000, // Get frame at 1 second
      quality: 0.7,
    });
    
    console.log('✅ Thumbnail generated');
    return uri;
  } catch (error) {
    console.error('❌ Failed to generate thumbnail:', error);
    return null;
  }
}

/**
 * Compress image/thumbnail for smaller size
 */
async function compressImage(uri: string, width: number = 480, quality: number = 0.6): Promise<string> {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width } }],
      { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
    );
    return result.uri;
  } catch (error) {
    console.error('Failed to compress image:', error);
    return uri;
  }
}

/**
 * Upload a single file and return public URL
 */
async function uploadSingleFile(
  uri: string,
  fileName: string,
  bucket: string,
  contentType: string,
  retries: number = 3
): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: 'base64',
  });
  
  const arrayBuffer = decode(base64);
  const data = await uploadWithRetry(arrayBuffer, fileName, contentType, bucket, 1, retries);
  
  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);
  
  return publicUrlData.publicUrl;
}

/**
 * Get content type from file extension
 */
function getContentType(uri: string): string {
  const ext = uri.split('.').pop()?.toLowerCase() || '';
  
  const contentTypes: Record<string, string> = {
    'mp4': 'video/mp4',
    'mov': 'video/quicktime',
    'avi': 'video/x-msvideo',
    'webm': 'video/webm',
    'm4v': 'video/x-m4v',
    '3gp': 'video/3gpp',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif',
    'webp': 'image/webp',
  };
  
  return contentTypes[ext] || 'application/octet-stream';
}

/**
 * Get file extension from URI
 */
function getFileExtension(uri: string): string {
  const ext = uri.split('.').pop()?.toLowerCase();
  return ext || 'mp4';
}

/**
 * Main upload function - generates thumbnail and uploads video
 * Returns object with videoUrl and thumbnailUrl
 * 
 * NOTE: In Expo Go, videos are uploaded without compression.
 * For smaller files, record videos using the camera with Low quality setting.
 */
export async function uploadVideo(
  uri: string,
  questionId: string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const bucket = opts.bucket || 'question-videos';
  
  try {
    console.log('📹 Starting video upload...');
    console.log('📍 URI:', uri);
    
    // Step 1: Get file info
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (!fileInfo.exists) {
      throw new Error('Video file does not exist');
    }
    
    const originalSizeMB = 'size' in fileInfo && fileInfo.size 
      ? fileInfo.size / (1024 * 1024) 
      : 0;
    console.log(`📦 File size: ${originalSizeMB.toFixed(2)} MB`);
    
    // Step 2: Check size limits
    if (originalSizeMB > (opts.maxVideoSizeMB || 100)) {
      throw new Error(`Video too large: ${originalSizeMB.toFixed(1)}MB. Maximum: ${opts.maxVideoSizeMB}MB. Try recording with Low quality or a shorter video.`);
    }
    
    // Step 3: Generate thumbnail
    let thumbnailUrl: string | undefined;
    if (opts.generateThumbnail !== false) {
      const thumbnailUri = await generateThumbnail(uri);
      if (thumbnailUri) {
        // Compress thumbnail to small size
        const compressedThumbnail = await compressImage(thumbnailUri, 480, 0.6);
        
        // Upload thumbnail
        console.log('☁️ Uploading thumbnail...');
        const thumbFileName = `${questionId}/thumb_${Date.now()}.jpg`;
        thumbnailUrl = await uploadSingleFile(compressedThumbnail, thumbFileName, bucket, 'image/jpeg', 2);
        console.log('✅ Thumbnail uploaded');
      }
    }
    
    // Step 4: Read video as base64
    console.log('📖 Reading video file...');
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    
    if (!base64 || base64.length === 0) {
      throw new Error('Failed to read video file - empty content');
    }
    
    // Step 5: Convert to ArrayBuffer
    console.log('🔄 Preparing for upload...');
    const arrayBuffer = decode(base64);
    
    // Step 6: Generate filename
    const ext = getFileExtension(uri);
    const fileName = `${questionId}/${Date.now()}.${ext}`;
    const contentType = getContentType(uri);
    
    console.log(`📝 Filename: ${fileName}`);
    
    // Step 7: Upload video
    console.log('☁️ Uploading video...');
    const data = await uploadWithRetry(
      arrayBuffer,
      fileName,
      contentType,
      bucket,
      1,
      opts.retries || 3
    );
    
    console.log('✅ Video upload successful');
    
    // Step 8: Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);
    
    const videoUrl = publicUrlData.publicUrl;
    console.log('🔗 Video URL:', videoUrl);
    
    return {
      videoUrl,
      thumbnailUrl,
      originalSizeMB,
    };
    
  } catch (error: any) {
    console.error('❌ Video upload failed:', error);
    throw error;
  }
}

/**
 * Get file size in MB
 */
export async function getFileSizeMB(uri: string): Promise<number> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    return ('size' in info && info.size ? info.size : 0) / (1024 * 1024);
  } catch (error) {
    console.error('Error getting file size:', error);
    return 0;
  }
}

/**
 * Check if file exists
 */
export async function fileExists(uri: string): Promise<boolean> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    return info.exists;
  } catch {
    return false;
  }
}
