export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type AppStackParamList = {
  Home: undefined;
  Category: { categoryId: string; categoryName: string };
  Notes: { noteId: string };
  AddCategory: undefined;
  AddNotes: { defaultCategoryId?: string } | undefined;
};
