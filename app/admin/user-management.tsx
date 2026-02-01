import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Users, CheckCircle, XCircle, Clock, Phone, Mail } from 'lucide-react-native';
import { supabase, userService, profileService, Class } from '@/lib/supabase';

interface PendingUser {
  id: string;
  email: string;
  full_name?: string;
  form?: 1 | 2 | 3;
  contact_number?: string;
  has_paid: boolean;
  admin_approved: boolean;
  created_at: string;
}

export default function AdminUserManagementScreen() {
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [availableClasses, setAvailableClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingUsers, setProcessingUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadPendingUsers(),
        loadAvailableClasses()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingUsers = async () => {
    try {
      const users = await userService.getPendingUsers();
      setPendingUsers(users);
    } catch (error) {
      console.error('Error loading pending users:', error);
      throw error;
    }
  };

  const loadAvailableClasses = async () => {
    try {
      const classes = await profileService.getAvailableClasses();
      setAvailableClasses(classes);
    } catch (error) {
      console.error('Error loading classes:', error);
      throw error;
    }
  };

  const handleApproveUser = async (user: PendingUser) => {
    if (!user.has_paid) {
      Alert.alert('Payment Required', 'This user has not completed payment yet.');
      return;
    }

    // Show class selection
    const classOptions = availableClasses.map(cls => ({
      text: `${cls.name} (${cls.current_students}/${cls.capacity} students)`,
      onPress: () => approveAndAssignToClass(user, cls.id)
    }));

    Alert.alert(
      'Select Class',
      `Approve ${user.full_name || user.email} and assign to class:`,
      [
        ...classOptions,
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const approveAndAssignToClass = async (user: PendingUser, classId: string) => {
    try {
      setProcessingUsers(prev => new Set(prev).add(user.id));
      
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!currentUser) {
        Alert.alert('Error', 'Please sign in again');
        return;
      }

      await userService.approveAndAssignUser(user.id, classId, currentUser.id);
      
      Alert.alert('Success', `${user.full_name || user.email} has been approved and assigned to class!`);
      
      // Refresh the list
      await loadPendingUsers();
    } catch (error) {
      console.error('Error approving user:', error);
      Alert.alert('Error', 'Failed to approve user. Please try again.');
    } finally {
      setProcessingUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(user.id);
        return newSet;
      });
    }
  };

  const handleRejectUser = async (user: PendingUser) => {
    Alert.alert(
      'Reject User',
      `Are you sure you want to reject ${user.full_name || user.email}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              setProcessingUsers(prev => new Set(prev).add(user.id));
              
              // Delete the user account
              // Note: This would require admin privileges in Supabase
              // For now, we'll just mark them as rejected
              Alert.alert('Info', 'User rejection functionality needs admin database access to be implemented.');
              
            } catch (error) {
              console.error('Error rejecting user:', error);
              Alert.alert('Error', 'Failed to reject user. Please try again.');
            } finally {
              setProcessingUsers(prev => {
                const newSet = new Set(prev);
                newSet.delete(user.id);
                return newSet;
              });
            }
          }
        }
      ]
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const renderUserItem = ({ item: user }: { item: PendingUser }) => {
    const isProcessing = processingUsers.has(user.id);

    return (
      <View style={styles.userCard}>
        <View style={styles.userHeader}>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user.full_name || 'No Name'}</Text>
            <View style={styles.userDetails}>
              <Mail size={14} color="#666" />
              <Text style={styles.userDetailText}>{user.email}</Text>
            </View>
            {user.contact_number && (
              <View style={styles.userDetails}>
                <Phone size={14} color="#666" />
                <Text style={styles.userDetailText}>{user.contact_number}</Text>
              </View>
            )}
            {user.form && (
              <View style={styles.formBadge}>
                <Text style={styles.formBadgeText}>Form {user.form}</Text>
              </View>
            )}
          </View>
          
          <View style={styles.statusIndicators}>
            <View style={[styles.statusBadge, user.has_paid ? styles.paidBadge : styles.unpaidBadge]}>
              <Text style={[styles.statusText, user.has_paid ? styles.paidText : styles.unpaidText]}>
                {user.has_paid ? 'PAID' : 'UNPAID'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.userActions}>
          <TouchableOpacity
            style={[styles.approveButton, (!user.has_paid || isProcessing) && styles.disabledButton]}
            onPress={() => handleApproveUser(user)}
            disabled={!user.has_paid || isProcessing}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <CheckCircle size={16} color="#fff" />
                <Text style={styles.approveButtonText}>Approve & Assign</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.rejectButton, isProcessing && styles.disabledButton]}
            onPress={() => handleRejectUser(user)}
            disabled={isProcessing}
          >
            <XCircle size={16} color="#fff" />
            <Text style={styles.rejectButtonText}>Reject</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.createdAt}>
          Registered: {new Date(user.created_at).toLocaleDateString()}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading pending users...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Users size={24} color="#22592d" />
        <Text style={styles.headerTitle}>User Management</Text>
        <Text style={styles.headerSubtitle}>
          {pendingUsers.length} users awaiting approval
        </Text>
      </View>

      <FlatList
        data={pendingUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Clock size={48} color="#ccc" />
            <Text style={styles.emptyText}>No pending users</Text>
            <Text style={styles.emptySubtext}>All users have been processed</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
    marginTop: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  listContainer: {
    padding: 20,
  },
  userCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  userDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  userDetailText: {
    marginLeft: 6,
    fontSize: 14,
    color: '#666',
  },
  formBadge: {
    backgroundColor: '#22592d20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  formBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22592d',
  },
  statusIndicators: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paidBadge: {
    backgroundColor: '#22592d20',
  },
  unpaidBadge: {
    backgroundColor: '#ff000020',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  paidText: {
    color: '#22592d',
  },
  unpaidText: {
    color: '#ff0000',
  },
  userActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#22592d',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#ff4444',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  disabledButton: {
    opacity: 0.5,
  },
  approveButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  rejectButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  createdAt: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#999',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 4,
  },
});