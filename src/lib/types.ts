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
  borrowedBy?: string | null; // Student ID
  loanId?: string | null;
}

export interface Loan {
  id: string;
  studentId: string;
  studentName: string;
  bookId: string;
  bookTitle: string;
  borrowedDate: string; // ISO 8601 format
  dueDate: string;      // ISO 8601 format
  returnedDate?: string | null; // ISO 8601 format
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface Student {
  id: string;
  name: string;
  membershipNumber: string;
  batch: string;
}
