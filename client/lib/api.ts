import {
  ApiError,
  AuthResponse,
  Book,
  BookCopy,
  CreateBookDto,
  CreateUserDto,
  IssueBookDto,
  LoginDto,
  RegisterDto,
  RenewBookDto,
  ReturnBookDto,
  Transaction,
  TransactionType,
  UpdateBookDto,
  UpdateUserDto,
  User,
  BookCopyStatus,
} from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        (headers as Record<string, string>)["Authorization"] =
          `Bearer ${token}`;
      }
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      const error: ApiError = {
        statusCode: response.status,
        message: errorData.message || "An unexpected error occurred",
        error: errorData.error || "Internal Server Error",
      };
      throw error;
    }

    const text = await response.text();
    return text ? JSON.parse(text) : ({} as T);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    return this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    return this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>("/users/me");
  }

  async getUsers(role?: string): Promise<User[]> {
    const params = role ? `?role=${role}` : "";
    return this.request<User[]>(`/users${params}`);
  }

  async getUser(id: string): Promise<User> {
    return this.request<User>(`/users/${id}`);
  }

  async createUser(dto: CreateUserDto): Promise<User> {
    return this.request<User>("/users", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async updateUser(id: string, dto: UpdateUserDto): Promise<User> {
    return this.request<User>(`/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/users/${id}`, {
      method: "DELETE",
    });
  }

  async getBooks(search?: string, category?: string): Promise<Book[]> {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (category) params.append("category", category);
    const queryString = params.toString();
    return this.request<Book[]>(
      `/books${queryString ? `?${queryString}` : ""}`,
    );
  }

  async getBook(id: string): Promise<Book> {
    return this.request<Book>(`/books/${id}`);
  }

  async createBook(dto: CreateBookDto): Promise<Book> {
    return this.request<Book>("/books", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async updateBook(id: string, dto: UpdateBookDto): Promise<Book> {
    return this.request<Book>(`/books/${id}`, {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }

  async deleteBook(id: string): Promise<Book> {
    return this.request<Book>(`/books/${id}`, {
      method: "DELETE",
    });
  }

  async getInventory(
    bookId?: string,
    status?: BookCopyStatus,
  ): Promise<BookCopy[]> {
    const params = new URLSearchParams();
    if (bookId) params.append("bookId", bookId);
    if (status) params.append("status", status);
    const queryString = params.toString();
    return this.request<BookCopy[]>(
      `/inventory${queryString ? `?${queryString}` : ""}`,
    );
  }

  async getBookCopy(id: string): Promise<BookCopy> {
    return this.request<BookCopy>(`/inventory/${id}`);
  }

  async createBookCopy(bookId: string): Promise<BookCopy> {
    return this.request<BookCopy>("/inventory", {
      method: "POST",
      body: JSON.stringify({ bookId }),
    });
  }

  async createMultipleBookCopies(
    bookId: string,
    count: number,
  ): Promise<BookCopy[]> {
    return this.request<BookCopy[]>(
      `/inventory/bulk/${bookId}?count=${count}`,
      {
        method: "POST",
      },
    );
  }

  async deleteBookCopy(id: string): Promise<BookCopy> {
    return this.request<BookCopy>(`/inventory/${id}`, {
      method: "DELETE",
    });
  }

  async getTransactions(
    userId?: string,
    bookCopyId?: string,
    type?: TransactionType,
  ): Promise<Transaction[]> {
    const params = new URLSearchParams();
    if (userId) params.append("userId", userId);
    if (bookCopyId) params.append("bookCopyId", bookCopyId);
    if (type) params.append("type", type);
    const queryString = params.toString();
    return this.request<Transaction[]>(
      `/transactions${queryString ? `?${queryString}` : ""}`,
    );
  }

  async getTransaction(id: string): Promise<Transaction> {
    return this.request<Transaction>(`/transactions/${id}`);
  }

  async getActiveIssues(userId: string): Promise<Transaction[]> {
    return this.request<Transaction[]>(`/transactions/active/${userId}`);
  }

  async getOverdueBooks(): Promise<Transaction[]> {
    return this.request<Transaction[]>("/transactions/overdue");
  }

  async issueBook(dto: IssueBookDto): Promise<Transaction> {
    return this.request<Transaction>("/transactions/issue", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async returnBook(dto: ReturnBookDto): Promise<Transaction> {
    return this.request<Transaction>("/transactions/return", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async renewBook(dto: RenewBookDto): Promise<Transaction> {
    return this.request<Transaction>("/transactions/renew", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  async deleteTransaction(id: string): Promise<void> {
    return this.request<void>(`/transactions/${id}`, {
      method: "DELETE",
    });
  }
}

export const api = new ApiClient(API_BASE_URL);
