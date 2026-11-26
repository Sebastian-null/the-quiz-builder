import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { QuestionView } from '@/components/QuestionView';
import { StatusMessage } from '@/components/StatusMessage';
import { ApiError, getErrorMessage, getQuiz } from '@/services/quizApi';
import { Quiz } from '@/services/types';

export default function QuizDetailPage() {
  const router = useRouter();
  // Can be undefined for a moment while the router reads the URL
  const id = typeof router.query.id === 'string' ? router.query.id : undefined;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;

    // If the user switches to another quiz quickly, ignore the old response
    let ignore = false;

    getQuiz(id)
      .then((data) => {
        if (!ignore) setQuiz(data);
      })
      .catch((err) => {
        if (ignore) return;
        // 400 = id like "abc", 404 = no such quiz. For the user both mean "not found".
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true);
        } else {
          setError(getErrorMessage(err));
        }
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (notFound) {
    return (
      <StatusMessage>
        Quiz not found.{' '}
        <Link href="/quizzes" className="font-medium text-indigo-600 hover:underline">
          Back to all quizzes
        </Link>
      </StatusMessage>
    );
  }

  if (error) {
    return <StatusMessage variant="error">{error}</StatusMessage>;
  }

  if (!quiz) {
    return <StatusMessage>Loading quiz...</StatusMessage>;
  }

  return (
    <>
      <Head>
        <title>{`${quiz.title} | Quiz Builder`}</title>
      </Head>

      <Link href="/quizzes" className="text-sm text-indigo-600 hover:underline">
        ← All quizzes
      </Link>

      <h1 className="mt-2 mb-1 text-2xl font-bold wrap-anywhere">{quiz.title}</h1>
      <p className="mb-6 text-sm text-slate-500">
        {quiz.questions.length} {quiz.questions.length === 1 ? 'question' : 'questions'}
      </p>

      <ol className="space-y-4">
        {quiz.questions.map((question, index) => (
          <QuestionView key={question.id} question={question} number={index + 1} />
        ))}
      </ol>
    </>
  );
}
