import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../services/api';
import { Category, Note, User } from '../types/models';

const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'auth_user',
  CATEGORIES: 'cached_categories',
  NOTES: 'cached_notes',
};

interface DataContextValue {
  user: User | null;
  token: string | null;
  categories: Category[];
  notes: Note[];
  isReady: boolean;
  isSyncing: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  syncFromServer: (overrideToken?: string) => Promise<void>;
  addCategory: (name: string, color: string) => Promise<Category>;
  deleteCategory: (id: string) => Promise<void>;
  addNote: (categoryId: string, title: string, content: string) => Promise<Note>;
  updateNote: (
    id: string,
    categoryId: string,
    title: string,
    content: string
  ) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Hydrate Single Source of Truth from AsyncStorage on startup
  useEffect(() => {
    const loadStoredData = async () => {
      try {
        const [savedToken, savedUser, savedCats, savedNotes] =
          await Promise.all([
            AsyncStorage.getItem(STORAGE_KEYS.TOKEN),
            AsyncStorage.getItem(STORAGE_KEYS.USER),
            AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES),
            AsyncStorage.getItem(STORAGE_KEYS.NOTES),
          ]);

        if (savedToken) setToken(savedToken);
        if (savedUser) setUser(JSON.parse(savedUser));
        if (savedCats) setCategories(JSON.parse(savedCats));
        if (savedNotes) setNotes(JSON.parse(savedNotes));

        if (savedToken) {
          syncFromServer(savedToken).catch(() => {});
        }
      } finally {
        setIsReady(true);
      }
    };

    loadStoredData();
  }, []);

  const saveCategories = async (next: Category[]) => {
    setCategories(next);
    await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(next));
  };

  const saveNotes = async (next: Note[]) => {
    setNotes(next);
    await AsyncStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(next));
  };

  const syncFromServer = async (overrideToken?: string) => {
    const activeToken = overrideToken || token;
    if (!activeToken) return;

    setIsSyncing(true);
    try {
      const [remoteCats, remoteNotes] = await Promise.all([
        api.getCategories(activeToken),
        api.getNotes(activeToken),
      ]);
      await Promise.all([saveCategories(remoteCats), saveNotes(remoteNotes)]);
    } finally {
      setIsSyncing(false);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await api.login(email, password);
    setToken(res.token);
    setUser(res.user);
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, res.token);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.user));
    await syncFromServer(res.token);
  };

  const signup = async (name: string, email: string, password: string) => {
    const res = await api.signup(name, email, password);
    setToken(res.token);
    setUser(res.user);
    await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, res.token);
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(res.user));
    await syncFromServer(res.token);
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    setCategories([]);
    setNotes([]);
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.TOKEN,
      STORAGE_KEYS.USER,
      STORAGE_KEYS.CATEGORIES,
      STORAGE_KEYS.NOTES,
    ]);
  };

  const addCategory = async (name: string, color: string) => {
    const tempId = `local-cat-${Date.now()}`;
    const optimistic: Category = {
      id: tempId,
      name: name.trim(),
      color,
      createdAt: new Date().toISOString(),
    };

    const nextList = [...categories, optimistic];
    await saveCategories(nextList);

    if (token) {
      try {
        const created = await api.createCategory(token, name.trim(), color);
        const reconciled = nextList.map((c) => (c.id === tempId ? created : c));
        await saveCategories(reconciled);
        return created;
      } catch {
        // Keep optimistic local copy if offline
      }
    }
    return optimistic;
  };

  const deleteCategory = async (id: string) => {
    const nextCats = categories.filter((c) => c.id !== id);
    const nextNotes = notes.filter((n) => n.categoryId !== id);
    await Promise.all([saveCategories(nextCats), saveNotes(nextNotes)]);

    if (token && !id.startsWith('local-')) {
      try {
        await api.deleteCategory(token, id);
      } catch {
        // Already removed from local storage
      }
    }
  };

  const addNote = async (
    categoryId: string,
    title: string,
    content: string
  ) => {
    const tempId = `local-note-${Date.now()}`;
    const now = new Date().toISOString();
    const optimistic: Note = {
      id: tempId,
      categoryId,
      title: title.trim(),
      content,
      createdAt: now,
      updatedAt: now,
    };

    const nextList = [optimistic, ...notes];
    await saveNotes(nextList);

    if (token) {
      try {
        const created = await api.createNote(token, {
          categoryId,
          title: title.trim(),
          content,
        });
        const reconciled = nextList.map((n) => (n.id === tempId ? created : n));
        await saveNotes(reconciled);
        return created;
      } catch {
        // Keep optimistic local copy if offline
      }
    }
    return optimistic;
  };

  const updateNote = async (
    id: string,
    categoryId: string,
    title: string,
    content: string
  ) => {
    const now = new Date().toISOString();
    const nextList = notes.map((n) =>
      n.id === id
        ? { ...n, categoryId, title: title.trim(), content, updatedAt: now }
        : n
    );
    await saveNotes(nextList);

    if (token && !id.startsWith('local-')) {
      try {
        const updated = await api.updateNote(token, id, {
          categoryId,
          title: title.trim(),
          content,
        });
        const reconciled = nextList.map((n) => (n.id === id ? updated : n));
        await saveNotes(reconciled);
      } catch {
        // Keep local edit if offline
      }
    }
  };

  const deleteNote = async (id: string) => {
    const nextList = notes.filter((n) => n.id !== id);
    await saveNotes(nextList);

    if (token && !id.startsWith('local-')) {
      try {
        await api.deleteNote(token, id);
      } catch {
        // Already removed from local SSOT
      }
    }
  };

  return (
    <DataContext.Provider
      value={{
        user,
        token,
        categories,
        notes,
        isReady,
        isSyncing,
        login,
        signup,
        logout,
        syncFromServer,
        addCategory,
        deleteCategory,
        addNote,
        updateNote,
        deleteNote,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used inside DataProvider');
  }
  return ctx;
}
