import Link from 'next/link';
import { QuizSummary } from '@/services/types';

interface QuizListItemProps {
  quiz: QuizSummary;
  isDeleting: boolean;
  onDelete: (quiz: QuizSummary) => void;
}

export function QuizListItem({ quiz, isDeleting, onDelete }: QuizListItemProps) {
  const questionsLabel = quiz.questionCount === 1 ? 'question' : 'questions';

  return (
    <li className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-indigo-300">
      {/* The whole left part is a link to the details page */}
      <Link href={`/quizzes/${quiz.id}`} className="min-w-0 flex-1 p-4">
        <h2 className="truncate font-semibold">{quiz.title}</h2>
        <p className="text-sm text-slate-500">
          {quiz.questionCount} {questionsLabel}
        </p>
      </Link>

      <button
        type="button"
        onClick={() => onDelete(quiz)}
        disabled={isDeleting}
        aria-label={`Delete quiz "${quiz.title}"`}
        title="Delete quiz"
        className="mr-2 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
      >
        <TrashIcon />
      </button>
    </li>
  );
}

function TrashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}
