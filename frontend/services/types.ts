// Shapes of the data the backend sends and receives

export type QuestionType = 'BOOLEAN' | 'INPUT' | 'CHECKBOX';

// One item from GET /quizzes
export interface QuizSummary {
  id: number;
  title: string;
  createdAt: string;
  questionCount: number;
}

export interface Option {
  id: number;
  text: string;
  isCorrect: boolean;
  position: number;
}

export interface Question {
  id: number;
  type: QuestionType;
  text: string;
  position: number;
  correctBoolean: boolean | null; // only for BOOLEAN
  correctText: string | null; // only for INPUT
  options: Option[]; // only for CHECKBOX
}

// Response of GET /quizzes/:id
export interface Quiz {
  id: number;
  title: string;
  createdAt: string;
  questions: Question[];
}

// Body of POST /quizzes
export type CreateQuestionPayload =
  | { type: 'BOOLEAN'; text: string; correctAnswer: boolean }
  | { type: 'INPUT'; text: string; correctAnswer: string }
  | { type: 'CHECKBOX'; text: string; options: { text: string; isCorrect: boolean }[] };

export interface CreateQuizPayload {
  title: string;
  questions: CreateQuestionPayload[];
}
