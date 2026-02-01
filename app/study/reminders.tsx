import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Plus, Clock, Bell, Calendar, BookOpen, Target, Trash2, Check, X, CreditCard as Edit } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

// Types
type ReminderType = 'study' | 'assignment' | 'exam' | 'break';

interface StudyReminder {
  id: string;
  user_id?: string | null;
  title: string;
  subject: string;
  time: string;
  days: string[];
  description?: string | null;
  reminder_type: ReminderType;
  is_active: boolean;
  created_at?: string;
}

type ReminderForm = {
  title: string;
  subject: string;
  time: string;
  days: string[];
  description: string;
  reminder_type: ReminderType;
};

const DAYS_OF_WEEK = [
  { id: 'monday', label: 'Mon', full: 'Monday' },
  { id: 'tuesday', label: 'Tue', full: 'Tuesday' },
  { id: 'wednesday', label: 'Wed', full: 'Wednesday' },
  { id: 'thursday', label: 'Thu', full: 'Thursday' },
  { id: 'friday', label: 'Fri', full: 'Friday' },
  { id: 'saturday', label: 'Sat', full: 'Saturday' },
  { id: 'sunday', label: 'Sun', full: 'Sunday' },
];

const REMINDER_TYPES = [
  { id: 'study' as const, label: 'Study Session', icon: BookOpen, color: '#22592d' },
  { id: 'assignment' as const, label: 'Assignment', icon: Target, color: '#D4A012' },
  { id: 'exam' as const, label: 'Exam', icon: Calendar, color: '#C53030' },
  { id: 'break' as const, label: 'Break', icon: Clock, color: '#38A169' },
];

export default function StudyRemindersScreen() {
  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState<StudyReminder[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ReminderForm>({
    title: '',
    subject: '',
    time: '',
    days: [],
    description: '',
    reminder_type: 'study',
  });

  useEffect(() => {
    loadReminders();
  }, []);

  const getUserId = async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error) throw error;
    return data.user?.id ?? null;
  };

  const loadReminders = async () => {
    try {
      setLoading(true);
      const userId = await getUserId();
      if (!userId) {
        setReminders([]);
        return;
      }
      const { data, error } = await supabase
        .from('study_reminders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReminders((data ?? []) as StudyReminder[]);
    } catch (error) {
      console.error('Error loading reminders:', error);
      Alert.alert('Error', 'Failed to load reminders');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      title: '',
      subject: '',
      time: '',
      days: [],
      description: '',
      reminder_type: 'study',
    });
    setShowModal(true);
  };

  const openEditModal = (reminder: StudyReminder) => {
    setEditingId(reminder.id);
    setFormData({
      title: reminder.title,
      subject: reminder.subject,
      time: reminder.time,
      days: reminder.days || [],
      description: reminder.description || '',
      reminder_type: reminder.reminder_type,
    });
    setShowModal(true);
  };

  const saveReminder = async () => {
    if (!formData.title.trim() || !formData.subject.trim() || !formData.time.trim() || formData.days.length === 0) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const userId = await getUserId();
      if (!userId) {
        Alert.alert('Not signed in', 'Please sign in to save reminders.');
        return;
      }

      if (editingId) {
        const { data, error } = await supabase
          .from('study_reminders')
          .update({
            title: formData.title.trim(),
            subject: formData.subject.trim(),
            time: formData.time.trim(),
            days: formData.days,
            description: formData.description?.trim() || null,
            reminder_type: formData.reminder_type,
          })
          .eq('id', editingId)
          .eq('user_id', userId)
          .select('*')
          .single();

        if (error) throw error;

        setReminders(prev => prev.map(r => (r.id === editingId ? (data as StudyReminder) : r)));
        Alert.alert('Success', 'Reminder updated!');
      } else {
        const { data, error } = await supabase
          .from('study_reminders')
          .insert({
            user_id: userId,
            title: formData.title.trim(),
            subject: formData.subject.trim(),
            time: formData.time.trim(),
            days: formData.days,
            description: formData.description?.trim() || null,
            reminder_type: formData.reminder_type,
            is_active: true,
          })
          .select('*')
          .single();

        if (error) throw error;

        setReminders(prev => [data as StudyReminder, ...prev]);
        Alert.alert('Success', 'Reminder created!');
      }
      setShowModal(false);
    } catch (error) {
      console.error('Error saving reminder:', error);
      Alert.alert('Error', 'Failed to save reminder');
    }
  };

  const confirmDelete = (message: string, onConfirm: () => void) => {
    if (Platform.OS === 'web') {
      if (window.confirm(message)) onConfirm();
    } else {
      Alert.alert('Delete', message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onConfirm },
      ]);
    }
  };

  const deleteReminder = async (id: string) => {
    try {
      const userId = await getUserId();
      if (!userId) {
        Alert.alert('Not signed in', 'Please sign in to delete reminders.');
        return;
      }

      const { error } = await supabase
        .from('study_reminders')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;

      setReminders(prev => prev.filter(r => r.id !== id));
      if (Platform.OS !== 'web') {
        Alert.alert('Success', 'Reminder deleted successfully!');
      }
    } catch (err) {
      console.error('Error deleting reminder:', err);
      Alert.alert('Error', 'Failed to delete reminder');
    }
  };

  const toggleDay = (dayId: string) => {
    setFormData(prev => ({
      ...prev,
      days: prev.days.includes(dayId) ? prev.days.filter(d => d !== dayId) : [...prev.days, dayId],
    }));
  };

  const formatDays = (days: string[]) => {
    if (days.length === 7) return 'Every day';
    if (days.length === 5 && !days.includes('saturday') && !days.includes('sunday')) return 'Weekdays';
    if (days.length === 2 && days.includes('saturday') && days.includes('sunday')) return 'Weekends';
    return days.map(day => DAYS_OF_WEEK.find(d => d.id === day)?.label).filter(Boolean).join(', ');
  };

  const getReminderTypeInfo = (type: StudyReminder['reminder_type']) => {
    return REMINDER_TYPES.find(t => t.id === type) || REMINDER_TYPES[0];
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Study Reminders</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading reminders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Study Reminders</Text>
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <Plus size={24} color="#22592d" />
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Bell size={20} color="#22592d" />
            <Text style={styles.statNumber}>{reminders.filter(r => r.is_active).length}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Calendar size={20} color="#38A169" />
            <Text style={styles.statNumber}>{reminders.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>

        <View style={styles.content}>
          {reminders.length > 0 ? (
            <View style={styles.remindersContainer}>
              <Text style={styles.sectionTitle}>Your Reminders</Text>
              {reminders.map((reminder) => {
                const typeInfo = getReminderTypeInfo(reminder.reminder_type);
                const IconComponent = typeInfo.icon;

                return (
                  <View key={reminder.id} style={styles.reminderCard}>
                    <View style={styles.reminderHeader}>
                      <View style={styles.reminderMainInfo}>
                        <View style={[styles.reminderIcon, { backgroundColor: `${typeInfo.color}15` }]}>
                          <IconComponent size={20} color={typeInfo.color} />
                        </View>
                        <View style={styles.reminderDetails}>
                          <Text style={styles.reminderTitle}>{reminder.title}</Text>
                          <Text style={styles.reminderSubject}>{reminder.subject}</Text>
                          <Text style={styles.reminderType}>{typeInfo.label}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.reminderInfo}>
                      <View style={styles.timeContainer}>
                        <Clock size={14} color="#8E8E93" />
                        <Text style={styles.timeText}>{reminder.time}</Text>
                      </View>
                      <View style={styles.daysContainer}>
                        <Calendar size={14} color="#8E8E93" />
                        <Text style={styles.daysText}>{formatDays(reminder.days || [])}</Text>
                      </View>
                    </View>

                    {reminder.description ? (
                      <Text style={styles.reminderDescription}>{reminder.description}</Text>
                    ) : null}

                    <View style={styles.reminderActions}>
                      <TouchableOpacity
                        style={styles.editButton}
                        onPress={() => openEditModal(reminder)}
                      >
                        <Edit size={16} color="#22592d" />
                        <Text style={styles.editButtonText}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={(e: any) => {
                          e?.stopPropagation?.();
                          confirmDelete('Delete this reminder?', () => deleteReminder(reminder.id));
                        }}
                      >
                        <Trash2 size={16} color="#C53030" />
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Bell size={48} color="#8E8E93" />
              <Text style={styles.emptyTitle}>No Reminders Yet</Text>
              <Text style={styles.emptyText}>
                Create your first study reminder to stay organized
              </Text>
              <TouchableOpacity style={styles.emptyButton} onPress={openAddModal}>
                <Plus size={20} color="#FFFFFF" />
                <Text style={styles.emptyButtonText}>Add Reminder</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.modalCloseButton}
              onPress={() => setShowModal(false)}
            >
              <X size={24} color="#8E8E93" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Reminder' : 'Add Reminder'}
            </Text>
            <TouchableOpacity
              style={styles.modalSaveButton}
              onPress={saveReminder}
            >
              <Check size={24} color="#22592d" />
            </TouchableOpacity>
          </View>

          {Platform.OS === 'ios' || Platform.OS === 'android' ? (
            <KeyboardAvoidingView 
              style={styles.modalKeyboard}
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
              <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                {/* Form content */}
                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Title *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.title}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                    placeholder="e.g., Math Study Session"
                    placeholderTextColor="#8E8E93"
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Subject *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.subject}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, subject: text }))}
                    placeholder="e.g., Mathematics"
                    placeholderTextColor="#8E8E93"
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Time *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={formData.time}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, time: text }))}
                    placeholder="e.g., 16:00 or 4:00 PM"
                    placeholderTextColor="#8E8E93"
                  />
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Type</Text>
                  <View style={styles.typeSelector}>
                    {REMINDER_TYPES.map((type) => {
                      const IconComponent = type.icon;
                      const isSelected = formData.reminder_type === type.id;
                      
                      return (
                        <TouchableOpacity
                          key={type.id}
                          style={[
                            styles.typeOption,
                            isSelected && { backgroundColor: `${type.color}15`, borderColor: type.color }
                          ]}
                          onPress={() => setFormData(prev => ({ ...prev, reminder_type: type.id }))}
                        >
                          <IconComponent size={16} color={isSelected ? type.color : '#8E8E93'} />
                          <Text style={[
                            styles.typeOptionText,
                            isSelected && { color: type.color }
                          ]}>
                            {type.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Days *</Text>
                  <View style={styles.daysSelector}>
                    {DAYS_OF_WEEK.map((day) => (
                      <TouchableOpacity
                        key={day.id}
                        style={[
                          styles.dayOption,
                          formData.days.includes(day.id) && styles.selectedDayOption
                        ]}
                        onPress={() => toggleDay(day.id)}
                      >
                        <Text style={[
                          styles.dayOptionText,
                          formData.days.includes(day.id) && styles.selectedDayOptionText
                        ]}>
                          {day.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.formSection}>
                  <Text style={styles.formLabel}>Description</Text>
                  <TextInput
                    style={[styles.formInput, styles.textArea]}
                    value={formData.description}
                    onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                    placeholder="Optional notes..."
                    placeholderTextColor="#8E8E93"
                    multiline
                    numberOfLines={3}
                  />
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          ) : (
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Form content for web */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Title *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.title}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                  placeholder="e.g., Math Study Session"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Subject *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.subject}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, subject: text }))}
                  placeholder="e.g., Mathematics"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Time *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.time}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, time: text }))}
                  placeholder="e.g., 16:00 or 4:00 PM"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Type</Text>
                <View style={styles.typeSelector}>
                  {REMINDER_TYPES.map((type) => {
                    const IconComponent = type.icon;
                    const isSelected = formData.reminder_type === type.id;
                    
                    return (
                      <TouchableOpacity
                        key={type.id}
                        style={[
                          styles.typeOption,
                          isSelected && { backgroundColor: `${type.color}15`, borderColor: type.color }
                        ]}
                        onPress={() => setFormData(prev => ({ ...prev, reminder_type: type.id }))}
                      >
                        <IconComponent size={16} color={isSelected ? type.color : '#8E8E93'} />
                        <Text style={[
                          styles.typeOptionText,
                          isSelected && { color: type.color }
                        ]}>
                          {type.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Days *</Text>
                <View style={styles.daysSelector}>
                  {DAYS_OF_WEEK.map((day) => (
                    <TouchableOpacity
                      key={day.id}
                      style={[
                        styles.dayOption,
                        formData.days.includes(day.id) && styles.selectedDayOption
                      ]}
                      onPress={() => toggleDay(day.id)}
                    >
                      <Text style={[
                        styles.dayOptionText,
                        formData.days.includes(day.id) && styles.selectedDayOptionText
                      ]}>
                        {day.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={formData.description}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
                  placeholder="Optional notes..."
                  placeholderTextColor="#8E8E93"
                  multiline
                  numberOfLines={3}
                />
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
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
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 16,
  },
  remindersContainer: {
    paddingBottom: 32,
  },
  reminderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  reminderHeader: {
    marginBottom: 12,
  },
  reminderMainInfo: {
    flexDirection: 'row',
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  reminderDetails: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  reminderSubject: {
    fontSize: 14,
    color: '#22592d',
    fontWeight: '500',
    marginBottom: 2,
  },
  reminderType: {
    fontSize: 12,
    color: '#8E8E93',
  },
  reminderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 16,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  daysContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  daysText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '500',
  },
  reminderDescription: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  reminderActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  editButtonText: {
    fontSize: 14,
    color: '#22592d',
    fontWeight: '500',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deleteButtonText: {
    fontSize: 14,
    color: '#C53030',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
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
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#22592d',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  modalKeyboard: {
    flex: 1,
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
  modalCloseButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
    textAlign: 'center',
  },
  modalSaveButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  formLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    gap: 6,
  },
  typeOptionText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  daysSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dayOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  selectedDayOption: {
    backgroundColor: '#22592d',
    borderColor: '#22592d',
  },
  dayOptionText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  selectedDayOptionText: {
    color: '#FFFFFF',
  },
});