import { NativeModules, Platform } from 'react-native';
import { Category, Note, User } from '../types/models';

function resolveBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // In Expo Go / dev mode, scriptURL has the Metro host IP (works on real phones too)
  const scriptURL: string | undefined = NativeModules.SourceCode?.scriptURL;
  if (scriptURL) {
    const match = scriptURL.match(/^https?:\/\/([^:/]+)/);
    if (match && match[1]) {
      return `http://${match[1]}:8080/api`;
    }
  }

  return Platform.OS === 'android'
    ? 'http://10.0.2.2:8080/api'
    : 'http://localhost:8080/api';
}

export const API_BASE_URL = resolveBaseUrl();

interface AuthPayload {
  token: string;
  user: User;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error(
        'Server is taking too long to respond. If it just woke up, please try again.'
      );
    }
    throw new Error(
      `Network error reaching ${API_BASE_URL}: ${err?.message || 'Connection failed'}`
    );
  } finally {
    clearTimeout(timer);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data as T;
}

export const api = {
  signup: (name: string, email: string, password: string) =>
    request<AuthPayload>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<AuthPayload>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getCategories: (token: string) =>
    request<Category[]>('/categories', { method: 'GET' }, token),

  createCategory: (token: string, name: string, color: string) =>
    request<Category>(
      '/categories',
      {
        method: 'POST',
        body: JSON.stringify({ name, color }),
      },
      token
    ),

  deleteCategory: (token: string, id: string) =>
    request<void>(`/categories/${id}`, { method: 'DELETE' }, token),

  getNotes: (token: string) =>
    request<Note[]>('/notes', { method: 'GET' }, token),

  createNote: (
    token: string,
    payload: { categoryId: string; title: string; content: string }
  ) =>
    request<Note>(
      '/notes',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      token
    ),

  updateNote: (
    token: string,
    id: string,
    payload: { categoryId: string; title: string; content: string }
  ) =>
    request<Note>(
      `/notes/${id}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  deleteNote: (token: string, id: string) =>
    request<void>(`/notes/${id}`, { method: 'DELETE' }, token),
};
