// Shared TypeScript types for LibConnect FST (Sistem Perpustakaan)

export type UserRole = "ADMIN" | "STUDENT";
export type LoanStatus = "PENDING" | "APPROVED" | "REJECTED" | "RETURNED";
export type NotificationType =
  | "LOAN_APPROVED"
  | "LOAN_REJECTED"
  | "REMINDER"
  | "ANNOUNCEMENT";

export interface User {
  id: string;
  name: string;
  email: string;
  nim?: string | null;
  role: UserRole;
  createdAt?: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string | null;
  category: string[];
  stock: number;
  coverUrl: string;
  publisher: string;
  year: number;
  description: string;
  isActive: boolean;
  availableStock?: number;
  createdAt?: string;
}

export interface Loan {
  id: string;
  userId: string;
  bookId: string;
  borrowDate: string;
  returnDate: string;
  quantity: number;
  notes: string;
  status: LoanStatus;
  createdAt: string;
  user?: Pick<User, "id" | "name" | "email" | "nim">;
  book?: Pick<Book, "id" | "title" | "author" | "stock">;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  nim: string;
  password: string;
}

export interface CreateLoanPayload {
  bookId: string;
  borrowDate: string;
  returnDate: string;
  quantity: number;
  notes?: string;
}

export interface ApiError {
  error: string;
}
