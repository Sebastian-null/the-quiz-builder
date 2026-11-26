import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { QuizListItem } from '@/components/QuizListItem';
import { StatusMessage } from '@/components/StatusMessage';
import { ApiError, deleteQuiz, getErrorMessage, getQuizzes } from '@/services/quizApi';
import { QuizSummary } from '@/services/types';

export default function QuizListPage() {
  const [quizzes, setQuizzes] = useState<QuizSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [deleteError, setDeleteError] = useState('');
  // id of the quiz being deleted right now (to disable its button)
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Load quizzes once when the page opens
  useEffect(() => {
    getQuizzes()
      .then((data) => setQuizzes(data))
      .catch((error) => setLoadError(getErrorMessage(error)))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleDelete(quiz: QuizSummary) {
    if (!window.confirm(`Delete "${quiz.title}"? This cannot be undone.`)) {
      return;
    }

    setDeletingId(quiz.id);
    setDeleteError('');

    try {
      await deleteQuiz(quiz.id);
      removeFromList(quiz.id);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        // Already deleted (e.g. in another tab) – just remove it from the page
        removeFromList(quiz.id);
      } else {
        setDeleteError(getErrorMessage(error));
      }
    } finally {
      setDeletingId(null);
    }
  }

  function removeFromList(id: number) {
    setQuizzes((current) => current.filter((quiz) => quiz.id !== id));
  }

  return (
    <>
      <Head>
        <title>All quizzes | Quiz Builder</title>
      </Head>

      <h1 className="mb-6 text-2xl font-bold">All quizzes</h1>

      {deleteError && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{deleteError}</p>
      )}

      {isLoading ? (
        <StatusMessage>Loading quizzes...</StatusMessage>
      ) : loadError ? (
        <StatusMessage variant="error">{loadError}</StatusMessage>
      ) : quizzes.length === 0 ? (
        <StatusMessage>
          No quizzes yet.{' '}
          <Link href="/create" className="font-medium text-indigo-600 hover:underline">
            Create your first quiz
          </Link>
        </StatusMessage>
      ) : (
        <ul className="space-y-3">
          {quizzes.map((quiz) => (
            <QuizListItem
              key={quiz.id}
              quiz={quiz}
              isDeleting={deletingId === quiz.id}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </>
  );
}
