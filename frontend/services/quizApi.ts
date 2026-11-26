import { CreateQuizPayload, Quiz, QuizSummary } from './types';

// Remove a trailing "/" so we never request "http://localhost:4000//quizzes"
const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/+$/, '');

// Error with the HTTP status, so pages can react differently to 404, 400, etc.
export class ApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      // Only requests with a body (POST) need to say that the body is JSON
      headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
  } catch {
    // fetch only throws when the server can't be reached at all
    throw new ApiError('Cannot connect to the server. Is the backend running?', 0);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const details = Array.isArray(body?.errors)
      ? body.errors.map((error: { message: string }) => error.message)
      : [];
    throw new ApiError(
      body?.message || `Request failed (${response.status})`,
      response.status,
      details,
    );
  }

  // 204 No Content has no body to read
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export function getQuizzes() {
  return request<QuizSummary[]>('/quizzes');
}

export function getQuiz(id: string) {
  return request<Quiz>(`/quizzes/${encodeURIComponent(id)}`);
}

export function createQuiz(data: CreateQuizPayload) {
  return request<{ id: number }>('/quizzes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteQuiz(id: number) {
  return request<void>(`/quizzes/${id}`, { method: 'DELETE' });
}

// Turns any caught error into text we can show to the user
export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong';
}
