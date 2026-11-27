import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { CATEGORY_COLORS, COLORS } from '../theme/colors';

type Props = NativeStackScreenProps<AppStackParamList, 'AddCategory'>;

export default function AddCategoryScreen({ navigation }: Props) {
  const { addCategory } = useData();
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(CATEGORY_COLORS[0]);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please enter a category name.');
      return;
    }

    setSaving(true);
    try {
      await addCategory(name.trim(), selectedColor);
      navigation.goBack();
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Could not create category.');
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
          <Text style={styles.navTitle}>Add Category</Text>
          <View style={styles.navSide} />
        </View>

        <View style={styles.container}>
          <View style={styles.inputCard}>
            <Text style={styles.inputLabel}>Category Name</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. College, Projects, Ideas"
              placeholderTextColor={COLORS.textSubtle}
              autoFocus
            />
          </View>

          <Text style={styles.sectionLabel}>Color Tag</Text>
          <View style={styles.colorRow}>
            {CATEGORY_COLORS.map((color) => {
              const active = color === selectedColor;
              return (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: color },
                    active && styles.colorSwatchActive,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {active && (
                    <Ionicons name="checkmark" size={18} color={COLORS.white} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, saving && styles.disabledBtn]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={styles.primaryButtonText}>
              {saving ? 'Saving...' : 'Save Category'}
            </Text>
          </TouchableOpacity>
        </View>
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
    paddingTop: 24,
  },
  inputCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 24,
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
  sectionLabel: {
    fontFamily: 'Nunito_700Bold',
    fontSize: 14,
    color: COLORS.textDark,
    marginBottom: 12,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 32,
  },
  colorSwatch: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorSwatchActive: {
    borderWidth: 3,
    borderColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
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
