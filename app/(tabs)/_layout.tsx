import { Tabs } from 'expo-router';
import { Chrome as Home, BookOpen, Calendar, User } from 'lucide-react-native';
import { analyticsService } from '@/lib/analytics';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';

export default function TabLayout() {
  useEffect(() => {
    // Track screen activity when tabs are accessed
    const trackTabActivity = (tabName: string) => {
      analyticsService.trackScreenActivity(tabName, 'screen_open', 0);
    };
    
    // This is a simplified approach - in a real app you'd use navigation listeners
    analyticsService.trackScreenActivity('Home', 'study_session', 0);
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#22592d',
          borderTopWidth: 0,
          borderTopColor: 'transparent',
          paddingBottom: 8,
          paddingTop: 8,
          height: 88,
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: 'rgba(255, 255, 255, 0.6)',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ size, color }) => (
            <Home size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="schedules"
        options={{
          title: 'Schedules',
          tabBarIcon: ({ size, color }) => (
            <Calendar size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="subjects"
        options={{
          title: 'Subjects',
          tabBarIcon: ({ size, color }) => (
            <BookOpen size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="reachout"
        options={{
          title: 'Reachout',
          tabBarIcon: ({ size, color }) => (
            <User size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ size, color }) => (
            <User size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
});