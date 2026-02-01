import { supabase } from './supabase';

// Analytics and Gamification Service
export interface ClassAttendance {
  id: string;
  user_id: string;
  class_id: string;
  joined_at: string;
  duration_minutes: number;
  created_at: string;
}

export interface VideoActivity {
  id: string;
  user_id: string;
  video_id?: string;
  video_title: string;
  video_url: string;
  watched_at: string;
  watch_duration_seconds: number;
  completed: boolean;
  created_at: string;
}

export interface UserActivity {
  id: string;
  user_id: string;
  screen_name: string;
  activity_type: 'login' | 'test_completed' | 'competition_joined' | 'forum_post' | 'forum_reply' | 'resource_downloaded' | 'video_watched' | 'study_session' | 'achievement_earned' | 'badge_earned' | 'profile_updated';
  duration_seconds: number;
  created_at: string;
}

export interface Achievement {
  id: string;
  user_id: string;
  achievement_type: string;
  achievement_name: string;
  achievement_description: string;
  achievement_icon: string;
  points_awarded: number;
  earned_at: string;
  created_at: string;
}

export interface UserStreak {
  id: string;
  user_id: string;
  streak_type: 'daily_activity' | 'class_attendance' | 'video_watching';
  current_streak: number;
  longest_streak: number;
  last_activity_date: string;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsSummary {
  totalClassesJoined: number;
  totalClassesAvailable: number;
  attendancePercentage: number;
  totalVideosWatched: number;
  totalVideoWatchTime: number;
  totalAppUsageMinutes: number;
  currentStreaks: UserStreak[];
  recentAchievements: Achievement[];
  weeklyActivity: {
    day: string;
    minutes: number;
  }[];
  topActivities: {
    screen: string;
    count: number;
    percentage: number;
  }[];
}

export const analyticsService = {
  // Track class attendance
  async trackClassAttendance(classId: string, durationMinutes: number = 0) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('class_attendance')
        .insert({
          user_id: user.id,
          class_id: classId,
          duration_minutes: durationMinutes
        })
        .select()
        .single();

      if (error) throw error;

      // Update streaks
      await this.updateStreak(user.id, 'class_attendance');
      
      // Check for achievements
      await this.checkClassAttendanceAchievements(user.id);

      return data;
    } catch (error) {
      console.error('Error tracking class attendance:', error);
      throw error;
    }
  },

  // Track video activity
  async trackVideoActivity(videoTitle: string, videoUrl: string, watchDurationSeconds: number = 0, videoId?: string) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_activity_log')
        .insert({
          user_id: user.id,
          activity_type: 'video_watched',
          screen_name: videoTitle,
          duration_seconds: watchDurationSeconds
        })
        .select()
        .single();

      if (error) throw error;

      // Update streaks
      await this.updateStreak(user.id, 'video_watching');
      
      // Check for achievements
      await this.checkVideoWatchingAchievements(user.id);

      return data;
    } catch (error) {
      console.error('Error tracking video activity:', error);
      return null;
    }
  },

  // Track general app usage
  async trackScreenActivity(screenName: string, activityType: 'login' | 'test_completed' | 'competition_joined' | 'forum_post' | 'forum_reply' | 'resource_downloaded' | 'video_watched' | 'study_session' | 'achievement_earned' | 'badge_earned' | 'profile_updated', durationSeconds: number = 0) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('user_activity_log')
        .insert({
          user_id: user.id,
          activity_type: activityType,
          screen_name: screenName,
          duration_seconds: durationSeconds
        })
        .select()
        .single();

      if (error) throw error;

      // Update daily activity streak
      if (activityType === 'login') {
        await this.updateStreak(user.id, 'daily_activity');
      }

      return data;
    } catch (error) {
      console.error('Error tracking screen activity:', error);
      throw error;
    }
  },

  // Update user streaks
  async updateStreak(userId: string, streakType: UserStreak['streak_type']) {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Get current streak
      const { data: existingStreak } = await supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', userId)
        .eq('streak_type', streakType)
        .single();

      if (existingStreak) {
        const lastActivityDate = new Date(existingStreak.last_activity_date);
        const todayDate = new Date(today);
        const daysDiff = Math.floor((todayDate.getTime() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24));

        let newCurrentStreak = existingStreak.current_streak;
        
        if (daysDiff === 0) {
          // Same day, no change needed
          return existingStreak;
        } else if (daysDiff === 1) {
          // Consecutive day, increment streak
          newCurrentStreak = existingStreak.current_streak + 1;
        } else {
          // Streak broken, reset to 1
          newCurrentStreak = 1;
        }

        const newLongestStreak = Math.max(existingStreak.longest_streak, newCurrentStreak);

        const { data, error } = await supabase
          .from('user_streaks')
          .update({
            current_streak: newCurrentStreak,
            longest_streak: newLongestStreak,
            last_activity_date: today
          })
          .eq('id', existingStreak.id)
          .select()
          .single();

        if (error) throw error;

        // Check for streak achievements
        await this.checkStreakAchievements(userId, streakType, newCurrentStreak);

        return data;
      } else {
        // Create new streak
        const { data, error } = await supabase
          .from('user_streaks')
          .insert({
            user_id: userId,
            streak_type: streakType,
            current_streak: 1,
            longest_streak: 1,
            last_activity_date: today
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    } catch (error) {
      console.error('Error updating streak:', error);
      throw error;
    }
  },

  // Award achievement
  async awardAchievement(userId: string, achievementType: string, name: string, description: string, icon: string = '🏆', points: number = 10) {
    try {
      // Check if achievement already exists
      const { data: existing } = await supabase
        .from('user_achievements')
        .select('id')
        .eq('user_id', userId)
        .eq('achievement_type', achievementType)
        .single();

      if (existing) {
        return existing; // Already awarded
      }

      const { data, error } = await supabase
        .from('user_achievements')
        .insert({
          user_id: userId,
          achievement_type: achievementType,
          achievement_name: name,
          achievement_description: description,
          achievement_icon: icon,
          points_awarded: points
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error awarding achievement:', error);
      throw error;
    }
  },

  // Check class attendance achievements
  async checkClassAttendanceAchievements(userId: string) {
    try {
      const { count } = await supabase
        .from('class_attendance')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      const totalClasses = count || 0;

      // Award achievements based on milestones
      if (totalClasses >= 1) {
        await this.awardAchievement(userId, 'first_class', 'First Class', 'Joined your first online class!', '🎓', 5);
      }
      if (totalClasses >= 5) {
        await this.awardAchievement(userId, 'class_regular', 'Class Regular', 'Joined 5 online classes!', '📚', 15);
      }
      if (totalClasses >= 10) {
        await this.awardAchievement(userId, 'dedicated_student', 'Dedicated Student', 'Joined 10 online classes!', '⭐', 25);
      }
      if (totalClasses >= 25) {
        await this.awardAchievement(userId, 'class_champion', 'Class Champion', 'Joined 25 online classes!', '🏆', 50);
      }
    } catch (error) {
      console.error('Error checking class attendance achievements:', error);
    }
  },

  // Check video watching achievements
  async checkVideoWatchingAchievements(userId: string) {
    try {
      const { count } = await supabase
        .from('user_activity_log')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('activity_type', 'video_watched');

      const totalVideos = count || 0;

      // Award achievements based on milestones
      if (totalVideos >= 1) {
        await this.awardAchievement(userId, 'first_video', 'First Video', 'Watched your first educational video!', '📹', 5);
      }
      if (totalVideos >= 5) {
        await this.awardAchievement(userId, 'video_explorer', 'Video Explorer', 'Watched 5 educational videos!', '🔍', 15);
      }
      if (totalVideos >= 10) {
        await this.awardAchievement(userId, 'knowledge_seeker', 'Knowledge Seeker', 'Watched 10 educational videos!', '🧠', 25);
      }
      if (totalVideos >= 25) {
        await this.awardAchievement(userId, 'video_master', 'Video Master', 'Watched 25 educational videos!', '🎬', 50);
      }
    } catch (error) {
      console.error('Error checking video watching achievements:', error);
    }
  },

  // Check streak achievements
  async checkStreakAchievements(userId: string, streakType: string, currentStreak: number) {
    try {
      const streakName = streakType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
      
      if (currentStreak >= 3) {
        await this.awardAchievement(userId, `${streakType}_3_day`, '3-Day Streak', `Maintained a 3-day ${streakName} streak!`, '🔥', 10);
      }
      if (currentStreak >= 7) {
        await this.awardAchievement(userId, `${streakType}_week`, 'Week Warrior', `Maintained a 7-day ${streakName} streak!`, '⚡', 25);
      }
      if (currentStreak >= 14) {
        await this.awardAchievement(userId, `${streakType}_two_weeks`, 'Consistency King', `Maintained a 14-day ${streakName} streak!`, '👑', 50);
      }
      if (currentStreak >= 30) {
        await this.awardAchievement(userId, `${streakType}_month`, 'Monthly Master', `Maintained a 30-day ${streakName} streak!`, '🏅', 100);
      }
    } catch (error) {
      console.error('Error checking streak achievements:', error);
    }
  },

  // Get comprehensive analytics summary
  async getAnalyticsSummary(): Promise<AnalyticsSummary> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return {
        totalClassesJoined: 0,
        totalClassesAvailable: 0,
        attendancePercentage: 0,
        totalVideosWatched: 0,
        totalVideoWatchTime: 0,
        totalAppUsageMinutes: 0,
        currentStreaks: [],
        recentAchievements: [],
        weeklyActivity: [],
        topActivities: []
      };

      // Get class attendance data from user_activity_log
      const { count: totalClassesJoined } = await supabase
        .from('user_activity_log')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('activity_type', 'study_session')
        .eq('related_type', 'class');

      const { count: totalClassesAvailable } = await supabase
        .from('online_classes')
        .select('*', { count: 'exact', head: true });

      // Get video activity data from user_activity_log
      const { count: totalVideosWatched } = await supabase
        .from('user_activity_log')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('activity_type', 'video_watched');

      const { data: videoTimeData } = await supabase
        .from('user_activity_log')
        .select('activity_data')
        .eq('user_id', user.id)
        .eq('activity_type', 'video_watched');

      const totalVideoWatchTime = videoTimeData?.reduce((sum, record) => {
        const watchDuration = record.activity_data?.watch_duration_seconds || 0;
        return sum + watchDuration;
      }, 0) || 0;

      // Get app usage data
      const { data: appUsageData } = await supabase
        .from('user_activity_log')
        .select('duration_seconds')
        .eq('user_id', user.id);

      const totalAppUsageMinutes = Math.round((appUsageData?.reduce((sum, record) => sum + (record.duration_seconds || 0), 0) || 0) / 60);

      // Get current streaks
      const { data: currentStreaks } = await supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', user.id);

      // Get recent achievements
      const { data: recentAchievements } = await supabase
        .from('user_achievements')
        .select('*')
        .eq('user_id', user.id)
        .order('earned_at', { ascending: false })
        .limit(5);

      // Get weekly activity (last 7 days)
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      const { data: weeklyActivityData } = await supabase
        .from('user_activity_log')
        .select('created_at, duration_seconds')
        .eq('user_id', user.id)
        .gte('created_at', weekAgo.toISOString());

      // Process weekly activity
      const weeklyActivity = [];
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayName = days[date.getDay()];
        
        const dayActivity = weeklyActivityData?.filter(activity => {
          const activityDate = new Date(activity.created_at);
          return activityDate.toDateString() === date.toDateString();
        }) || [];

        const dayMinutes = Math.round(dayActivity.reduce((sum, activity) => sum + (activity.duration_seconds || 0), 0) / 60);
        
        weeklyActivity.push({
          day: dayName,
          minutes: dayMinutes
        });
      }

      // Get top activities
      const { data: topActivitiesData } = await supabase
        .from('user_activity_log')
        .select('activity_title')
        .eq('user_id', user.id)
        .eq('activity_type', 'login');

      const screenCounts: { [key: string]: number } = {};
      topActivitiesData?.forEach(activity => {
        screenCounts[activity.activity_title] = (screenCounts[activity.activity_title] || 0) + 1;
      });

      const totalScreenOpens = Object.values(screenCounts).reduce((sum, count) => sum + count, 0);
      const topActivities = Object.entries(screenCounts)
        .map(([screen, count]) => ({
          screen,
          count,
          percentage: totalScreenOpens > 0 ? Math.round((count / totalScreenOpens) * 100) : 0
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      return {
        totalClassesJoined: totalClassesJoined || 0,
        totalClassesAvailable: totalClassesAvailable || 0,
        attendancePercentage: totalClassesAvailable ? Math.round(((totalClassesJoined || 0) / totalClassesAvailable) * 100) : 0,
        totalVideosWatched: totalVideosWatched || 0,
        totalVideoWatchTime,
        totalAppUsageMinutes,
        currentStreaks: currentStreaks || [],
        recentAchievements: recentAchievements || [],
        weeklyActivity,
        topActivities
      };
    } catch (error) {
      console.error('Error getting analytics summary:', error);
      throw error;
    }
  },

  // Calculate streaks from activity data
  calculateStreaksFromActivity(activities: UserActivity[]): UserStreak[] {
    const streaks: UserStreak[] = [];
    
    // Group activities by type and date
    const activityByType: { [key: string]: string[] } = {};
    
    activities.forEach(activity => {
      const date = new Date(activity.created_at).toDateString();
      if (!activityByType[activity.activity_type]) {
        activityByType[activity.activity_type] = [];
      }
      if (!activityByType[activity.activity_type].includes(date)) {
        activityByType[activity.activity_type].push(date);
      }
    });
    
    // Calculate streaks for each activity type
    Object.entries(activityByType).forEach(([type, dates]) => {
      if (dates.length > 1) {
        streaks.push({
          id: `${type}_streak`,
          user_id: '',
          streak_type: type as UserStreak['streak_type'],
          current_streak: dates.length,
          longest_streak: dates.length,
          last_activity_date: dates[dates.length - 1],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    });
    
    return streaks;
  },

  // Get AI-powered insights
  async getAIInsights(): Promise<string[]> {
    try {
      const summary = await this.getAnalyticsSummary();
      const insights: string[] = [];

      // Attendance insights
      if (summary.attendancePercentage >= 90) {
        insights.push("🎯 Excellent attendance! You're attending 90%+ of your classes.");
      } else if (summary.attendancePercentage >= 70) {
        insights.push("📈 Good attendance rate. Try to join a few more classes to reach 90%.");
      } else if (summary.attendancePercentage < 50) {
        insights.push("⚠️ Low attendance detected. Consider joining more classes to improve your learning.");
      }

      // Video watching insights
      if (summary.totalVideosWatched >= 10) {
        insights.push("📹 Great job exploring educational videos! You're building strong learning habits.");
      } else if (summary.totalVideosWatched >= 5) {
        insights.push("🔍 You're making good progress with video learning. Try watching a few more!");
      } else {
        insights.push("💡 Explore more educational videos to enhance your understanding of subjects.");
      }

      // Streak insights
      const dailyStreak = summary.currentStreaks.find(s => s.streak_type === 'daily_activity');
      if (dailyStreak && dailyStreak.current_streak >= 7) {
        insights.push(`🔥 Amazing! You're on a ${dailyStreak.current_streak}-day activity streak. Keep it up!`);
      } else if (dailyStreak && dailyStreak.current_streak >= 3) {
        insights.push(`⚡ You're building momentum with a ${dailyStreak.current_streak}-day streak!`);
      }

      // Usage pattern insights
      const topActivity = summary.topActivities[0];
      if (topActivity) {
        insights.push(`📊 Your most visited section is ${topActivity.screen} (${topActivity.percentage}% of your activity).`);
      }

      // Weekly activity insights
      const thisWeekMinutes = summary.weeklyActivity.reduce((sum, day) => sum + day.minutes, 0);
      if (thisWeekMinutes >= 120) {
        insights.push("⭐ Excellent weekly engagement! You spent over 2 hours learning this week.");
      } else if (thisWeekMinutes >= 60) {
        insights.push("👍 Good weekly activity. Try to reach 2+ hours for optimal learning.");
      } else {
        insights.push("📚 Consider spending more time on the app to maximize your learning potential.");
      }

      // Achievement insights
      if (summary.recentAchievements.length >= 3) {
        insights.push("🏆 You're on fire! Multiple achievements unlocked recently.");
      }

      return insights.length > 0 ? insights : ["📈 Keep using the app to unlock personalized insights!"];
    } catch (error) {
      console.error('Error getting AI insights:', error);
      return ["📊 Unable to generate insights at the moment. Keep learning!"];
    }
  }
};