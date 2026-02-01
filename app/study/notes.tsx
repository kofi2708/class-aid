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
import { ArrowLeft, Plus, Search, BookOpen, Pin, CreditCard as Edit3, Trash2, X, Check, Hash, Calendar, Star } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';

interface StudyNote {
  id: string;
  user_id: string;
  title: string;
  content: string;
  subject?: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

const SUBJECTS = ['Math', 'Science', 'Physics', 'Chemistry', 'Biology', 'English', 'History', 'Other'];

export default function StudyNotesScreen() {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingNote, setEditingNote] = useState<StudyNote | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    subject: '',
  });

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'Please sign in to access your notes');
        router.back();
        return;
      }

      const { data, error } = await supabase
        .from('study_notes')
        .select('*')
        .eq('user_id', user.id)
        .order('is_pinned', { ascending: false })
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (error) {
      console.error('Error loading notes:', error);
      Alert.alert('Error', 'Failed to load your notes');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingNote(null);
    setFormData({ title: '', content: '', subject: '' });
    setShowModal(true);
  };

  const openEditModal = (note: StudyNote) => {
    setEditingNote(note);
    setFormData({
      title: note.title,
      content: note.content,
      subject: note.subject || '',
    });
    setShowModal(true);
  };

  const saveNote = async () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Please enter a title for your note');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      if (editingNote) {
        // Update existing note
        const { error } = await supabase
          .from('study_notes')
          .update({
            title: formData.title.trim(),
            content: formData.content.trim(),
            subject: formData.subject || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingNote.id);

        if (error) throw error;
        Alert.alert('Success', 'Note updated successfully!');
      } else {
        // Create new note
        const { error } = await supabase
          .from('study_notes')
          .insert({
            user_id: user.id,
            title: formData.title.trim(),
            content: formData.content.trim(),
            subject: formData.subject || null,
            is_pinned: false,
          });

        if (error) throw error;
        Alert.alert('Success', 'Note created successfully!');
      }

      setShowModal(false);
      loadNotes();
    } catch (error) {
      console.error('Error saving note:', error);
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const togglePin = async (note: StudyNote) => {
    try {
      const { error } = await supabase
        .from('study_notes')
        .update({ is_pinned: !note.is_pinned })
        .eq('id', note.id);

      if (error) throw error;
      loadNotes();
    } catch (error) {
      console.error('Error toggling pin:', error);
      Alert.alert('Error', 'Failed to update note');
    }
  };

  // Replace your deleteNote with this version (no inner Alert.confirm UI)
  const deleteNote = async (note: StudyNote) => {
    try {
      const { error } = await supabase
        .from('study_notes')
        .delete()
        .eq('id', note.id);

      if (error) throw error;

      setNotes(prev => prev.filter(n => n.id !== note.id));

      // Optional: only show success toast on native (web confirm already showed)
      if (Platform.OS !== 'web') {
        Alert.alert('Success', 'Note deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      Alert.alert('Error', 'Failed to delete note');
    }
  };

  function confirmDelete(message: string, onConfirm: () => void) {
    if (Platform.OS === 'web') {
      if (window.confirm(message)) onConfirm();
    } else {
      Alert.alert('Delete', message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onConfirm },
      ]);
    }
  }

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (note.subject && note.subject.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getSubjectColor = (subject?: string) => {
    const colors: { [key: string]: string } = {
      'Math': '#22592d',
      'Science': '#38A169',
      'Physics': '#C53030',
      'Chemistry': '#AF52DE',
      'Biology': '#32D74B',
      'English': '#D4A012',
      'History': '#64748B',
      'Other': '#666666',
    };
    return colors[subject || 'Other'] || '#666666';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  const getPreviewText = (content: string) => {
    return content.length > 100 ? content.substring(0, 100) + '...' : content;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ArrowLeft size={24} color="#22592d" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Study Notes</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#22592d" />
          <Text style={styles.loadingText}>Loading your notes...</Text>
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
          <Text style={styles.headerTitle}>Study Notes</Text>
          <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
            <Plus size={24} color="#22592d" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Search size={20} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search notes..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#8E8E93"
          />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <BookOpen size={20} color="#22592d" />
            <Text style={styles.statNumber}>{notes.length}</Text>
            <Text style={styles.statLabel}>Total Notes</Text>
          </View>
          <View style={styles.statCard}>
            <Pin size={20} color="#D4A012" />
            <Text style={styles.statNumber}>{notes.filter(n => n.is_pinned).length}</Text>
            <Text style={styles.statLabel}>Pinned</Text>
          </View>
          <View style={styles.statCard}>
            <Hash size={20} color="#38A169" />
            <Text style={styles.statNumber}>{new Set(notes.map(n => n.subject).filter(Boolean)).size}</Text>
            <Text style={styles.statLabel}>Subjects</Text>
          </View>
        </View>

        {/* Notes List */}
        <View style={styles.content}>
          {filteredNotes.length > 0 ? (
            <View style={styles.notesContainer}>
              {filteredNotes.map((note) => (
                <TouchableOpacity
                  key={note.id}
                  style={[
                    styles.noteCard,
                    note.is_pinned && styles.pinnedNoteCard
                  ]}
                  onPress={() => openEditModal(note)}
                >
                  <View style={styles.noteHeader}>
                    <View style={styles.noteMainInfo}>
                      <Text style={styles.noteTitle}>{note.title}</Text>
                      {note.subject && (
                        <View style={[
                          styles.subjectBadge,
                          { backgroundColor: `${getSubjectColor(note.subject)}15` }
                        ]}>
                          <Text style={[
                            styles.subjectText,
                            { color: getSubjectColor(note.subject) }
                          ]}>
                            {note.subject}
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.noteActions}>
                      {note.is_pinned && (
                        <Pin size={16} color="#D4A012" fill="#D4A012" />
                      )}
                    </View>
                  </View>

                  {note.content && (
                    <Text style={styles.notePreview}>
                      {getPreviewText(note.content)}
                    </Text>
                  )}

                  <View style={styles.noteFooter}>
                    <View style={styles.noteDate}>
                      <Calendar size={14} color="#8E8E93" />
                      <Text style={styles.noteDateText}>
                        {formatDate(note.updated_at)}
                      </Text>
                    </View>

                    <View style={styles.noteQuickActions}>
                      <TouchableOpacity
                        style={styles.quickAction}
                        onPress={() => togglePin(note)}
                      >
                        <Pin size={16} color={note.is_pinned ? "#D4A012" : "#8E8E93"} />
                      </TouchableOpacity>
                      
                      <TouchableOpacity
                        style={styles.quickAction}
                        onPress={(e: any) => {
                          e?.stopPropagation?.(); // avoid parent row/link handling
                          console.log('Delete note pressed'); // sanity check
                          confirmDelete(`Delete "${note.title}"?`, () => deleteNote(note));
                        }}
                      >
                        <Trash2 size={16} color="#C53030" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <BookOpen size={48} color="#8E8E93" />
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No notes found' : 'No study notes yet'}
              </Text>
              <Text style={styles.emptyText}>
                {searchQuery 
                  ? 'Try adjusting your search terms'
                  : 'Create your first study note to organize your learning'
                }
              </Text>
              {!searchQuery && (
                <TouchableOpacity style={styles.emptyButton} onPress={openAddModal}>
                  <Plus size={20} color="#FFFFFF" />
                  <Text style={styles.emptyButtonText}>Create Note</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Add Button */}
      {notes.length > 0 && (
        <TouchableOpacity style={styles.floatingButton} onPress={openAddModal}>
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {/* Add/Edit Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <KeyboardAvoidingView 
            style={styles.modalKeyboard}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          >
            <View style={styles.modalHeader}>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowModal(false)}
              >
                <X size={24} color="#8E8E93" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>
                {editingNote ? 'Edit Note' : 'New Note'}
              </Text>
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={saveNote}
              >
                <Check size={24} color="#22592d" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Title *</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.title}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                  placeholder="Enter note title..."
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Subject</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectSelector}>
                  {SUBJECTS.map((subject) => (
                    <TouchableOpacity
                      key={subject}
                      style={[
                        styles.subjectOption,
                        formData.subject === subject && {
                          backgroundColor: `${getSubjectColor(subject)}15`,
                          borderColor: getSubjectColor(subject)
                        }
                      ]}
                      onPress={() => setFormData(prev => ({ 
                        ...prev, 
                        subject: prev.subject === subject ? '' : subject 
                      }))}
                    >
                      <Text style={[
                        styles.subjectOptionText,
                        formData.subject === subject && { color: getSubjectColor(subject) }
                      ]}>
                        {subject}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Content</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={formData.content}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, content: text }))}
                  placeholder="Write your notes here..."
                  placeholderTextColor="#8E8E93"
                  multiline
                  numberOfLines={10}
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 16,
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
  notesContainer: {
    paddingBottom: 100,
  },
  noteCard: {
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
  pinnedNoteCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#D4A012',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  noteMainInfo: {
    flex: 1,
    marginRight: 12,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 8,
  },
  subjectBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  subjectText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noteActions: {
    alignItems: 'center',
  },
  notePreview: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
    marginBottom: 16,
  },
  noteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  noteDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  noteDateText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  noteQuickActions: {
    flexDirection: 'row',
    gap: 12,
  },
  quickAction: {
    padding: 8,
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
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#22592d',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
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
    height: 200,
    textAlignVertical: 'top',
  },
  subjectSelector: {
    flexDirection: 'row',
  },
  subjectOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
    marginRight: 8,
  },
  subjectOptionText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
});