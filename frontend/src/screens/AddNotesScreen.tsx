import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useData } from '../context/DataContext';
import { AppStackParamList } from '../navigation/types';
import { COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<AppStackParamList, 'AddNotes'>;

export default function AddNotesScreen({ navigation, route }: Props) {
  const { categories, addNote } = useData();
  const initialCategoryId =
    route.params?.defaultCategoryId || categories[0]?.id || '';

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a note title.');
      return;
    }
    if (!categoryId) {
      Alert.alert(
        'Category required',
        'Please create or select a category first.'
      );
      return;
    }

    setSaving(true);
    try {
      await addNote(categoryId, title.trim(), content);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not save note.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.navSide}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
            <Text style={styles.navActionText}>Back</Text>
          </TouchableOpacity>
          <Text style={styles.navTitle}>Add Note</Text>
          <View style={styles.navSide} />
        </View>

        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Title</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter note title"
              placeholderTextColor={COLORS.textSubtle}
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Category</Text>
            {categories.length === 0 ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('AddCategory')}
              >
                <Text style={styles.createCatPrompt}>
                  No categories found — tap here to create one
                </Text>
              </TouchableOpacity>
            ) : (
              <Picker
                selectedValue={categoryId}
                onValueChange={(val) => setCategoryId(String(val))}
                style={styles.picker}
              >
                {categories.map((cat) => (
                  <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
                ))}
              </Picker>
            )}
          </View>

          <View style={[styles.inputCard, styles.contentCard]}>
            <Text style={styles.inputLabel}>Content</Text>
            <TextInput
              style={styles.contentInput}
              value={content}
              onChangeText={setContent}
              placeholder="Write your note here..."
              placeholderTextColor={COLORS.textSubtle}
              multiline
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, saving && styles.disabledBtn]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.primaryButtonText}>
              {saving ? 'Saving...' : 'Save Note'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
  },
  navBar: {
    height: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minWidth: 70,
  },
  navActionText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    color: COLORS.primary,
  },
  navTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: COLORS.textDark,
  },
  container: {
    padding: 16,
    paddingTop: 20,
    paddingBottom: 32,
  },
  inputCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 16,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  inputLabel: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  input: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    color: COLORS.textDark,
  },
  picker: {
    color: COLORS.textDark,
    marginHorizontal: -8,
  },
  createCatPrompt: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 14,
    color: COLORS.primary,
    paddingVertical: 8,
  },
  contentCard: {
    minHeight: 220,
  },
  contentInput: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textDark,
    minHeight: 180,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryButtonText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: COLORS.white,
  },
});
