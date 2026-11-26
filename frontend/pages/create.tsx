import Head from 'next/head';
import { useRouter } from 'next/router';
import { QuizForm } from '@/components/quiz-form/QuizForm';
import { createQuiz } from '@/services/quizApi';
import { CreateQuizPayload } from '@/services/types';

export default function CreateQuizPage() {
  const router = useRouter();

  async function handleSubmit(payload: CreateQuizPayload) {
    const quiz = await createQuiz(payload);
    // After saving, open the new quiz
    await router.push(`/quizzes/${quiz.id}`);
  }

  return (
    <>
      <Head>
        <title>Create quiz | Quiz Builder</title>
      </Head>

      <h1 className="mb-6 text-2xl font-bold">Create a quiz</h1>
      <QuizForm onSubmit={handleSubmit} />
    </>
  );
}
