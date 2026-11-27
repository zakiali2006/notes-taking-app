import React from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useData } from '../context/DataContext';
import { AppStackParamList } from '../navigation/types';
import { COLORS } from '../theme/colors';
import { Category } from '../types/models';

type Props = NativeStackScreenProps<AppStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const {
    user,
    categories,
    notes,
    isSyncing,
    syncFromServer,
    deleteCategory,
    logout,
  } = useData();

  const countNotesForCategory = (categoryId: string) =>
    notes.filter((n) => n.categoryId === categoryId).length;

  const confirmDeleteCategory = (cat: Category) => {
    Alert.alert(
      'Delete Category',
      `Delete "${cat.name}" and all notes inside it?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteCategory(cat.id),
        },
      ]
    );
  };

  const confirmLogout = () => {
    Alert.alert('Log out', 'Do you want to log out of your account?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  const renderCategory = ({ item }: { item: Category }) => {
    const count = countNotesForCategory(item.id);
    const accent = item.color || COLORS.primary;

    return (
      <TouchableOpacity
        style={styles.cardWrapper}
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate('Category', {
            categoryId: item.id,
            categoryName: item.name,
          })
        }
        onLongPress={() => confirmDeleteCategory(item)}
      >
        <View style={styles.cardBackLayer} />
        <View style={styles.categoryCard}>
          <View
            style={[styles.iconBadge, { backgroundColor: `${accent}1A` }]}
          >
            <Ionicons name="folder-outline" size={24} color={accent} />
          </View>
          <Text style={styles.categoryTitle} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.categoryCount}>
            {count} {count === 1 ? 'Note' : 'Notes'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Welcome, {user?.name || 'there'} !
          </Text>
          <Text style={styles.appTitle}>Note-Taking App</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => navigation.navigate('AddNotes')}
          >
            <Ionicons
              name="create-outline"
              size={22}
              color={COLORS.primary}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={confirmLogout}
          >
            <Ionicons
              name="log-out-outline"
              size={22}
              color={COLORS.textDark}
            />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.bannerSection}>
        <View style={styles.bannerStackBack} />
        <View style={styles.bannerStackMid} />
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.4 }}
          style={styles.bannerCard}
        >
          <View style={styles.bannerIconBox}>
            <Ionicons name="documents-outline" size={30} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.bannerTitle}>Your Workspace</Text>
            <Text style={styles.bannerSubtitle}>
              {categories.length}{' '}
              {categories.length === 1 ? 'Category' : 'Categories'} •{' '}
              {notes.length} {notes.length === 1 ? 'Note' : 'Notes'} saved
            </Text>
          </View>
        </LinearGradient>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={renderCategory}
        columnWrapperStyle={styles.gridRow}
        contentContainerStyle={styles.gridContent}
        refreshControl={
          <RefreshControl
            refreshing={isSyncing}
            onRefresh={() => syncFromServer().catch(() => {})}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No categories yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the + button below to create your first category.
            </Text>
          </View>
        }
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.bottomSideBtn}
          onPress={() => syncFromServer().catch(() => {})}
        >
          <Ionicons name="sync-outline" size={22} color={COLORS.textMuted} />
          <Text style={styles.bottomSideLabel}>Sync</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddCategory')}
        >
          <Ionicons name="add" size={30} color={COLORS.white} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomSideBtn}
          onPress={() => navigation.navigate('AddNotes')}
        >
          <Ionicons
            name="document-text-outline"
            size={22}
            color={COLORS.textMuted}
          />
          <Text style={styles.bottomSideLabel}>New Note</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    color: COLORS.textSubtle,
  },
  appTitle: {
    fontFamily: 'Nunito_900Black',
    fontSize: 22,
    color: COLORS.textDark,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 2,
  },
  bannerSection: {
    marginHorizontal: 16,
    marginTop: 6,
    marginBottom: 24,
    height: 148,
    alignItems: 'center',
  },
  bannerStackBack: {
    position: 'absolute',
    top: 34,
    width: '76%',
    height: 110,
    borderRadius: 15,
    backgroundColor: COLORS.stackBack,
  },
  bannerStackMid: {
    position: 'absolute',
    top: 12,
    width: '90%',
    height: 126,
    borderRadius: 15,
    backgroundColor: COLORS.stackMid,
  },
  bannerCard: {
    width: '100%',
    height: 126,
    borderRadius: 23,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  bannerIconBox: {
    width: 62,
    height: 62,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerTitle: {
    fontFamily: 'Nunito_900Black',
    fontSize: 20,
    color: COLORS.white,
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: 'rgba(255,255,255,0.82)',
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  cardWrapper: {
    width: '47.5%',
    position: 'relative',
  },
  cardBackLayer: {
    position: 'absolute',
    top: 6,
    right: -3,
    width: '94%',
    height: '94%',
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    transform: [{ rotate: '-4deg' }],
  },
  categoryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 18,
    minHeight: 158,
    justifyContent: 'space-between',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  iconBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 16,
    color: COLORS.textDark,
    marginBottom: 4,
  },
  categoryCount: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    color: COLORS.textMuted,
  },
  emptyBox: {
    alignItems: 'center',
    marginTop: 40,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontFamily: 'Nunito_800ExtraBold',
    fontSize: 18,
    color: COLORS.textDark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: 'Nunito_500Medium',
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    height: 64,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
  bottomSideBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
  },
  bottomSideLabel: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -28,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
});
