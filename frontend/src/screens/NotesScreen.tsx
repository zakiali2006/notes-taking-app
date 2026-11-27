import React, { useEffect, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useData } from '../context/DataContext';
import { AppStackParamList } from '../navigation/types';
import { COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<AppStackParamList, 'Notes'>;

export default function NotesScreen({ navigation, route }: Props) {
  const { noteId } = route.params;
  const { notes, categories, updateNote, deleteNote } = useData();

  const note = notes.find((n) => n.id === noteId);
  const category = categories.find((c) => c.id === note?.categoryId);

  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [note]);

  if (!note) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.navBar}>
          <TouchableOpacity
            style={styles.navSide}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
            <Text style={styles.navActionText}>Back</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.missingBox}>
          <Text style={styles.missingText}>This note could not be found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please enter a title for your note.');
      return;
    }
    await updateNote(note.id, note.categoryId, title.trim(), content);
    setIsEditing(false);
    Alert.alert('Saved', 'Your note has been updated.');
  };

  const handleDelete = () => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteNote(note.id);
          navigation.goBack();
        },
      },
    ]);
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

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {category?.name || 'Uncategorized'}
            </Text>
          </View>

          <View style={styles.rightActions}>
            <TouchableOpacity
              onPress={() => setIsEditing((prev) => !prev)}
              hitSlop={8}
            >
              <Ionicons
                name={isEditing ? 'close-outline' : 'create-outline'}
                size={22}
                color={COLORS.primary}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete} hitSlop={8}>
              <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.container}>
          <Text style={styles.timestamp}>
            Updated {new Date(note.updatedAt).toLocaleString()}
          </Text>

          {isEditing ? (
            <>
              <View style={styles.card}>
                <Text style={styles.label}>Title</Text>
                <TextInput
                  style={styles.titleInput}
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Note title"
                  placeholderTextColor={COLORS.textSubtle}
                />
              </View>

              <View style={[styles.card, styles.contentCard]}>
                <Text style={styles.label}>Content</Text>
                <TextInput
                  style={styles.contentInput}
                  value={content}
                  onChangeText={setContent}
                  placeholder="Write your note..."
                  placeholderTextColor={COLORS.textSubtle}
                  multiline
                  textAlignVertical="top"
                />
              </View>

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save Changes</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.readerCard}>
              <Text style={styles.readerTitle}>{note.title}</Text>
              <Text style={styles.readerBody}>
                {note.content || 'Tap the edit icon above to add content.'}
              </Text>
            </View>
          )}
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
  badge: {
    backgroundColor: COLORS.primaryTint,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
  },
  badgeText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 13,
    color: COLORS.primary,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minWidth: 70,
    justifyContent: 'flex-end',
  },
  container: {
    padding: 16,
    paddingBottom: 32,
  },
  timestamp: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 14,
  },
  readerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    minHeight: 320,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  readerTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 22,
    color: COLORS.textDark,
    marginBottom: 14,
  },
  readerBody: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.textBody,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  contentCard: {
    minHeight: 240,
  },
  label: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  titleInput: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 18,
    color: COLORS.textDark,
  },
  contentInput: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textDark,
    minHeight: 200,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 16,
    color: COLORS.white,
  },
  missingBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  missingText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    color: COLORS.textMuted,
  },
});
