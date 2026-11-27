export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Category {
  id: string;
  userId?: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface Note {
  id: string;
  userId?: string;
  categoryId: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}
