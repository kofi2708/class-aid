import { supabase } from './supabase';
import * as Device from 'expo-device';
import * as Application from 'expo-application';
import { Platform } from 'react-native';

export interface UserSession {
  id: string;
  user_id: string;
  device_id: string;
  device_name: string | null;
  device_platform: string;
  session_token: string;
  last_activity: string;
  created_at: string;
}

class SessionService {
  /**
   * Generate a unique device ID
   */
  private async getDeviceId(): Promise<string> {
    try {
      // Use device-specific unique identifier
      if (Platform.OS === 'ios') {
        const iosId = await Application.getIosIdForVendorAsync();
        return iosId || `ios-${Date.now()}`;
      } else if (Platform.OS === 'android') {
        return Application.androidId || `android-${Date.now()}`;
      } else {
        // For web, create a persistent device ID using browser fingerprint
        // Store in localStorage to persist across page reloads
        const storedDeviceId = typeof window !== 'undefined' ? localStorage.getItem('device_id') : null;
        if (storedDeviceId) {
          return storedDeviceId;
        }
        
        // Generate new device ID based on browser/device characteristics
        const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '';
        const screenResolution = typeof window !== 'undefined' ? `${window.screen.width}x${window.screen.height}` : '';
        const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const language = typeof navigator !== 'undefined' ? navigator.language : '';
        
        // Create a somewhat unique fingerprint (not perfect but good enough)
        const fingerprint = `${userAgent}-${screenResolution}-${timezone}-${language}`;
        
        // Hash the fingerprint to create device ID
        let hash = 0;
        for (let i = 0; i < fingerprint.length; i++) {
          const char = fingerprint.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash; // Convert to 32bit integer
        }
        const deviceId = `web-${Math.abs(hash)}`;
        
        // Store for future use
        if (typeof window !== 'undefined') {
          localStorage.setItem('device_id', deviceId);
        }
        
        return deviceId;
      }
    } catch (error) {
      console.error('Error getting device ID:', error);
      // Fallback: use timestamp but log warning
      console.warn('Using timestamp-based device ID as fallback - session management may not work correctly');
      return `${Platform.OS}-${Date.now()}`;
    }
  }

  /**
   * Get device information
   */
  private async getDeviceInfo() {
    const deviceId = await this.getDeviceId();
    return {
      device_id: deviceId,
      device_name: Device.modelName || Device.deviceName || 'Unknown Device',
      device_platform: Platform.OS,
    };
  }

  /**
   * Check if user has an active session on another device
   */
  async checkExistingSession(userId: string): Promise<UserSession | null> {
    try {
      const deviceInfo = await this.getDeviceInfo();
      
      const { data, error } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Error checking session:', error);
        return null;
      }

      // If session exists and it's on a different device
      if (data && data.device_id !== deviceInfo.device_id) {
        return data as UserSession;
      }

      return null;
    } catch (error) {
      console.error('Error checking existing session:', error);
      return null;
    }
  }

  /**
   * Create a new session for the current device
   * This will automatically replace any existing session (one_session_per_user constraint)
   */
  async createSession(userId: string, sessionToken: string): Promise<boolean> {
    try {
      const deviceInfo = await this.getDeviceInfo();

      // First, delete any existing session for this user
      await supabase
        .from('user_sessions')
        .delete()
        .eq('user_id', userId);

      // Create new session
      const { error } = await supabase
        .from('user_sessions')
        .insert({
          user_id: userId,
          ...deviceInfo,
          session_token: sessionToken,
        });

      if (error) {
        console.error('Error creating session:', error);
        return false;
      }

      console.log('✅ Session created successfully for device:', deviceInfo.device_name);
      return true;
    } catch (error) {
      console.error('Error creating session:', error);
      return false;
    }
  }

  /**
   * Update session activity timestamp
   */
  async updateSessionActivity(userId: string): Promise<void> {
    try {
      const deviceInfo = await this.getDeviceInfo();

      const { error } = await supabase
        .from('user_sessions')
        .update({ last_activity: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('device_id', deviceInfo.device_id);

      if (error) {
        console.error('Error updating session activity:', error);
      }
    } catch (error) {
      console.error('Error updating session activity:', error);
    }
  }

  /**
   * Delete user session (logout)
   */
  async deleteSession(userId: string): Promise<void> {
    try {
      await supabase
        .from('user_sessions')
        .delete()
        .eq('user_id', userId);

      console.log('🚪 Session deleted for user:', userId);
    } catch (error) {
      console.error('Error deleting session:', error);
    }
  }

  /**
   * Force logout other sessions and create new one
   */
  async forceLogoutOtherDevices(userId: string, sessionToken: string): Promise<boolean> {
    return await this.createSession(userId, sessionToken);
  }

  /**
   * Verify current device session is still valid
   */
  async verifySession(userId: string): Promise<boolean> {
    try {
      const deviceInfo = await this.getDeviceInfo();
      
      const { data, error } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('device_id', deviceInfo.device_id)
        .single();

      if (error || !data) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error verifying session:', error);
      return false;
    }
  }
}

export const sessionService = new SessionService();
