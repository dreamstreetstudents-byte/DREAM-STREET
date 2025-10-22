export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  bookNumber: string;
  category: string;
  coverImageUrl: string;
  coverImageHint: string;
  isAvailable: boolean;
  borrowedBy?: string | null;
  loanId?: string | null;
}

export interface Loan {
  id: string;
  userId: string;
  bookId: string;
  bookTitle: string;
  borrowedDate: string;
  dueDate: string;
  returnedDate?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
}
