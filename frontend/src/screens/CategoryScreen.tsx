import React, { useMemo, useState } from 'react';
import {
  FlatList,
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
import { Note } from '../types/models';

type Props = NativeStackScreenProps<AppStackParamList, 'Category'>;

type GridItem = { type: 'new' } | { type: 'note'; note: Note };

function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}.${month}.${year}`;
}

export default function CategoryScreen({ navigation, route }: Props) {
  const { categoryId, categoryName } = route.params;
  const { notes } = useData();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filteredNotes = useMemo(() => {
    const inCategory = notes.filter((n) => n.categoryId === categoryId);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return inCategory;
    return inCategory.filter(
      (n) =>
        n.title.toLowerCase().includes(trimmed) ||
        n.content.toLowerCase().includes(trimmed)
    );
  }, [notes, categoryId, query]);

  const gridData: GridItem[] = [
    { type: 'new' },
    ...filteredNotes.map((note) => ({ type: 'note' as const, note })),
  ];

  const renderItem = ({ item }: { item: GridItem }) => {
    if (item.type === 'new') {
      return (
        <TouchableOpacity
          style={styles.newNoteCard}
          onPress={() =>
            navigation.navigate('AddNotes', { defaultCategoryId: categoryId })
          }
        >
          <View style={styles.newNoteCircle}>
            <Ionicons name="add" size={22} color={COLORS.primary} />
          </View>
          <Text style={styles.newNoteLabel}>New note</Text>
        </TouchableOpacity>
      );
    }

    const { note } = item;
    return (
      <TouchableOpacity
        style={styles.noteCard}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('Notes', { noteId: note.id })}
      >
        <Text style={styles.noteTitle} numberOfLines={2}>
          {note.title}
        </Text>
        <Text style={styles.noteSnippet} numberOfLines={5}>
          {note.content || 'No content yet...'}
        </Text>
        <View style={styles.noteFooter}>
          <Text style={styles.noteDate}>{formatDate(note.updatedAt)}</Text>
          <Ionicons
            name="document-text-outline"
            size={13}
            color={COLORS.textMuted}
          />
        </View>
      </TouchableOpacity>
    );
  };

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

        <Text style={styles.navTitle} numberOfLines={1}>
          {categoryName}
        </Text>

        <TouchableOpacity
          style={[styles.navSide, styles.navRight]}
          onPress={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) setQuery('');
          }}
        >
          <Ionicons name="search-outline" size={18} color={COLORS.primary} />
          <Text style={styles.navActionText}>
            {searchOpen ? 'Close' : 'Search'}
          </Text>
        </TouchableOpacity>
      </View>

      {searchOpen && (
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder="Search notes in this category..."
            placeholderTextColor={COLORS.textSubtle}
            autoFocus
          />
        </View>
      )}

      <FlatList
        data={gridData}
        keyExtractor={(item, idx) =>
          item.type === 'new' ? 'new-card' : item.note.id || String(idx)
        }
        numColumns={2}
        renderItem={renderItem}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.gridContent}
      />

      <TouchableOpacity
        style={styles.floatingAddBtn}
        onPress={() =>
          navigation.navigate('AddNotes', { defaultCategoryId: categoryId })
        }
      >
        <Ionicons name="add" size={24} color={COLORS.white} />
        <Text style={styles.floatingAddText}>Add New Notes</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    minWidth: 72,
  },
  navRight: {
    justifyContent: 'flex-end',
  },
  navActionText: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 16,
    color: COLORS.primary,
  },
  navTitle: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 17,
    color: COLORS.textDark,
    maxWidth: '45%',
  },
  searchBox: {
    marginHorizontal: 15,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'Nunito_500Medium',
    fontSize: 14,
    color: COLORS.textDark,
  },
  gridContent: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 100,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  newNoteCard: {
    width: '48.2%',
    minHeight: 168,
    borderRadius: 14,
    backgroundColor: COLORS.primaryTint,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  newNoteCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  newNoteLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    color: COLORS.primary,
  },
  noteCard: {
    width: '48.2%',
    minHeight: 168,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    justifyContent: 'space-between',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  noteTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 16,
    color: COLORS.textDark,
    marginBottom: 6,
  },
  noteSnippet: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.textBody,
    flex: 1,
  },
  noteFooter: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  noteDate: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 11,
    color: COLORS.textMuted,
  },
  floatingAddBtn: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 22,
    backgroundColor: COLORS.primary,
    height: 52,
    paddingHorizontal: 22,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 6,
  },
  floatingAddText: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    color: COLORS.white,
  },
});
