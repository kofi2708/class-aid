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
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  Save,
  Trash2,
  GraduationCap,
  Layers,
  BookOpen,
  Clock,
  Target,
  Plus,
  X,
  ChevronRight,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { syllabusService, SyllabusYear, SyllabusTerm, SyllabusTopic } from '@/lib/supabase';

const THEME = {
  primary: '#059669',
  primaryLight: '#10B981',
  primaryBg: '#ECFDF5',
  slate: '#1E293B',
  danger: '#EF4444',
  dangerBg: '#FEE2E2',
  warning: '#F59E0B',
  warningBg: '#FEF3C7',
  surface: '#F8FAFC',
  white: '#FFFFFF',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
};

const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
  'english-language': 'English Language',
  'social-studies': 'Social Studies',
};

export default function SyllabusEditScreen() {
  const params = useLocalSearchParams<{
    id: string;
    editType: 'year' | 'term' | 'topic';
    editId?: string;
    parentId?: string;
  }>();

  const subjectSlug = params.id;
  const editType = params.editType || 'year';
  const editId = params.editId;
  const parentId = params.parentId;
  const isCreating = !editId;

  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isCreating);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('2 weeks');
  const [objectives, setObjectives] = useState<string[]>(['']);
  const [showObjectives, setShowObjectives] = useState(false);

  useEffect(() => {
    if (!isCreating) {
      loadExistingData();
    }
  }, [editId]);

  const loadExistingData = async () => {
    try {
      setLoading(true);
      
      if (editType === 'year') {
        const data = await syllabusService.getSyllabusForSubject(subjectSlug);
        const year = data.find(y => y.id === editId);
        if (year) {
          setName(year.name);
        }
      } else if (editType === 'term') {
        const data = await syllabusService.getSyllabusForSubject(subjectSlug);
        for (const year of data) {
          const term = year.terms?.find(t => t.id === editId);
          if (term) {
            setName(term.name);
            setDescription(term.description || '');
            break;
          }
        }
      } else if (editType === 'topic') {
        const data = await syllabusService.getSyllabusForSubject(subjectSlug);
        for (const year of data) {
          for (const term of year.terms || []) {
            const topic = term.topics?.find(t => t.id === editId);
            if (topic) {
              setTitle(topic.title);
              setDescription(topic.description || '');
              setDuration(topic.duration || '2 weeks');
              setObjectives(topic.objectives?.length ? topic.objectives : ['']);
              break;
            }
          }
        }
      }
    } catch (error) {
      console.log('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (editType === 'year') return isCreating ? 'Add Year' : 'Edit Year';
    if (editType === 'term') return isCreating ? 'Add Term' : 'Edit Term';
    if (editType === 'topic') return isCreating ? 'Add Topic' : 'Edit Topic';
    return 'Edit';
  };

  const getIcon = () => {
    if (editType === 'year') return <GraduationCap size={20} color="#FFFFFF" />;
    if (editType === 'term') return <Layers size={20} color="#FFFFFF" />;
    if (editType === 'topic') return <BookOpen size={20} color="#FFFFFF" />;
    return null;
  };

  const handleSave = async () => {
    // Validation
    if (editType === 'year' || editType === 'term') {
      if (!name.trim()) {
        Alert.alert('Error', 'Please enter a name');
        return;
      }
    } else if (editType === 'topic') {
      if (!title.trim()) {
        Alert.alert('Error', 'Please enter a topic title');
        return;
      }
    }

    try {
      setSaving(true);

      if (editType === 'year') {
        if (isCreating) {
          await syllabusService.createYear({
            subject_slug: subjectSlug,
            name: name.trim(),
          });
        } else {
          await syllabusService.updateYear(editId!, { name: name.trim() });
        }
      } else if (editType === 'term') {
        if (isCreating) {
          await syllabusService.createTerm({
            year_id: parentId!,
            name: name.trim(),
            description: description.trim() || undefined,
          });
        } else {
          await syllabusService.updateTerm(editId!, {
            name: name.trim(),
            description: description.trim() || undefined,
          });
        }
      } else if (editType === 'topic') {
        const cleanObjectives = objectives
          .map(o => o.trim())
          .filter(o => o.length > 0);

        if (isCreating) {
          await syllabusService.createTopic({
            term_id: parentId!,
            title: title.trim(),
            description: description.trim() || undefined,
            duration: duration.trim() || '2 weeks',
            objectives: cleanObjectives.length > 0 ? cleanObjectives : undefined,
          });
        } else {
          await syllabusService.updateTopic(editId!, {
            title: title.trim(),
            description: description.trim() || undefined,
            duration: duration.trim() || '2 weeks',
            objectives: cleanObjectives.length > 0 ? cleanObjectives : undefined,
          });
        }
      }

      Alert.alert('Success', isCreating ? 'Created successfully!' : 'Saved successfully!');
      router.back();
    } catch (error: any) {
      console.error('Save error details:', error);
      const errorMessage = error?.message || error?.toString() || 'Unknown error';
      Alert.alert(
        'Error', 
        `Failed to save ${editType}.\n\n${errorMessage}\n\nMake sure you've run the FIX_SYLLABUS_RLS.sql file in Supabase.`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    const doDelete = async () => {
      try {
        setSaving(true);
        if (editType === 'year') {
          await syllabusService.deleteYear(editId!);
        } else if (editType === 'term') {
          await syllabusService.deleteTerm(editId!);
        } else if (editType === 'topic') {
          await syllabusService.deleteTopic(editId!);
        }
        Alert.alert('Success', 'Deleted successfully!');
        router.back();
      } catch (error: any) {
        Alert.alert('Error', error.message || 'Failed to delete');
      } finally {
        setSaving(false);
      }
    };

    const itemName = editType === 'topic' ? title : name;
    const message = editType === 'year'
      ? `Delete "${itemName}"? This will delete all terms and topics within.`
      : editType === 'term'
      ? `Delete "${itemName}"? This will delete all topics within.`
      : `Delete topic "${itemName}"?`;

    if (Platform.OS === 'web') {
      if (window.confirm(message)) doDelete();
    } else {
      Alert.alert('Delete', message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  const addObjective = () => {
    setObjectives([...objectives, '']);
  };

  const updateObjective = (index: number, value: string) => {
    const updated = [...objectives];
    updated[index] = value;
    setObjectives(updated);
  };

  const removeObjective = (index: number) => {
    if (objectives.length > 1) {
      setObjectives(objectives.filter((_, i) => i !== index));
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={THEME.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={[THEME.slate, '#334155']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ArrowLeft size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <View style={styles.headerIconRow}>
            {getIcon()}
            <Text style={styles.headerTitle}>{getTitle()}</Text>
          </View>
          <Text style={styles.headerSubtitle}>{subjectNames[subjectSlug] || 'Subject'}</Text>
        </View>
        <View style={{ width: 44 }} />
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 120 }}
        >
          {/* Year Form */}
          {editType === 'year' && (
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <GraduationCap size={24} color={THEME.primary} />
                <Text style={styles.formHeaderTitle}>Year Details</Text>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Year Name *</Text>
                <TextInput
                  style={styles.formInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g., Year 1 (SHS 1)"
                  placeholderTextColor={THEME.textSecondary}
                  autoFocus={isCreating}
                />
                <Text style={styles.formHint}>
                  This is the academic year label displayed to students
                </Text>
              </View>
            </View>
          )}

          {/* Term Form */}
          {editType === 'term' && (
            <View style={styles.formCard}>
              <View style={styles.formHeader}>
                <Layers size={24} color={THEME.primary} />
                <Text style={styles.formHeaderTitle}>Term Details</Text>
              </View>
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Term Name *</Text>
                <TextInput
                  style={styles.formInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="e.g., First Term"
                  placeholderTextColor={THEME.textSecondary}
                  autoFocus={isCreating}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput
                  style={[styles.formInput, styles.formTextArea]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Brief description of what this term covers..."
                  placeholderTextColor={THEME.textSecondary}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
                <Text style={styles.formHint}>
                  Optional: Help students understand what to expect this term
                </Text>
              </View>
            </View>
          )}

          {/* Topic Form */}
          {editType === 'topic' && (
            <>
              <View style={styles.formCard}>
                <View style={styles.formHeader}>
                  <BookOpen size={24} color={THEME.primary} />
                  <Text style={styles.formHeaderTitle}>Topic Details</Text>
                </View>
                
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Topic Title *</Text>
                  <TextInput
                    style={styles.formInput}
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g., Introduction to Algebra"
                    placeholderTextColor={THEME.textSecondary}
                    autoFocus={isCreating}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>Description</Text>
                  <TextInput
                    style={[styles.formInput, styles.formTextArea]}
                    value={description}
                    onChangeText={setDescription}
                    placeholder="What will students learn in this topic..."
                    placeholderTextColor={THEME.textSecondary}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>

                <View style={styles.formGroup}>
                  <View style={styles.formLabelRow}>
                    <Clock size={16} color={THEME.textSecondary} />
                    <Text style={styles.formLabel}>Duration</Text>
                  </View>
                  <TextInput
                    style={styles.formInput}
                    value={duration}
                    onChangeText={setDuration}
                    placeholder="e.g., 2 weeks"
                    placeholderTextColor={THEME.textSecondary}
                  />
                </View>
              </View>

              {/* Objectives Card - Collapsible */}
              <View style={styles.formCard}>
                <TouchableOpacity
                  style={styles.objectivesHeader}
                  onPress={() => setShowObjectives(!showObjectives)}
                  activeOpacity={0.7}
                >
                  <View style={styles.objectivesHeaderLeft}>
                    <Target size={24} color={THEME.primary} />
                    <View>
                      <Text style={styles.formHeaderTitle}>Learning Objectives</Text>
                      <Text style={styles.objectivesCount}>
                        {objectives.filter(o => o.trim()).length} objective{objectives.filter(o => o.trim()).length !== 1 ? 's' : ''} added
                      </Text>
                    </View>
                  </View>
                  <View style={styles.objectivesToggle}>
                    <Text style={styles.objectivesToggleText}>
                      {showObjectives ? 'Hide' : 'View'} objectives
                    </Text>
                    <ChevronRight
                      size={16}
                      color={THEME.primary}
                      style={{ transform: [{ rotate: showObjectives ? '90deg' : '0deg' }] }}
                    />
                  </View>
                </TouchableOpacity>

                {showObjectives && (
                  <View style={styles.objectivesExpanded}>
                    <Text style={styles.objectivesHint}>
                      What should students be able to do after completing this topic?
                    </Text>

                    {objectives.map((objective, index) => (
                      <View key={index} style={styles.objectiveRow}>
                        <View style={styles.objectiveNumber}>
                          <Text style={styles.objectiveNumberText}>{index + 1}</Text>
                        </View>
                        <TextInput
                          style={styles.objectiveInput}
                          value={objective}
                          onChangeText={(text) => updateObjective(index, text)}
                          placeholder="Describe a learning objective..."
                          placeholderTextColor={THEME.textSecondary}
                        />
                        <TouchableOpacity
                          style={styles.removeObjectiveBtn}
                          onPress={() => removeObjective(index)}
                        >
                          <X size={16} color={THEME.danger} />
                        </TouchableOpacity>
                      </View>
                    ))}

                    <TouchableOpacity style={styles.addObjectiveBtn} onPress={addObjective}>
                      <Plus size={18} color={THEME.primary} />
                      <Text style={styles.addObjectiveText}>Add Objective</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </>
          )}
        </ScrollView>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          {!isCreating && (
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
              disabled={saving}
            >
              <Trash2 size={20} color={THEME.danger} />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[styles.saveButton, saving && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Save size={20} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {isCreating ? 'Create' : 'Save Changes'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: THEME.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  headerIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  formCard: {
    backgroundColor: THEME.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: THEME.border,
  },
  formHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
  },
  formGroup: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.textPrimary,
    marginBottom: 8,
  },
  formLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  formInput: {
    backgroundColor: THEME.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: THEME.textPrimary,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  formTextArea: {
    minHeight: 100,
    paddingTop: 14,
  },
  formHint: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 8,
    fontStyle: 'italic',
  },
  objectivesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  objectivesHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  objectivesCount: {
    fontSize: 12,
    color: THEME.textSecondary,
    marginTop: 2,
  },
  objectivesToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  objectivesToggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.primary,
  },
  objectivesExpanded: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
  },
  objectivesHint: {
    fontSize: 13,
    color: THEME.textSecondary,
    marginBottom: 16,
  },
  objectiveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  objectiveNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: THEME.primaryBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  objectiveNumberText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.primary,
  },
  objectiveInput: {
    flex: 1,
    backgroundColor: THEME.surface,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: THEME.textPrimary,
    borderWidth: 1,
    borderColor: THEME.border,
  },
  removeObjectiveBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: THEME.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addObjectiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: THEME.primary,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  addObjectiveText: {
    fontSize: 14,
    fontWeight: '600',
    color: THEME.primary,
  },
  bottomActions: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    backgroundColor: THEME.white,
    borderTopWidth: 1,
    borderTopColor: THEME.border,
    gap: 12,
  },
  deleteButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: THEME.dangerBg,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.danger,
  },
  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: THEME.primary,
    borderRadius: 16,
    height: 56,
    gap: 10,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
