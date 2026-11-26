import { prisma } from '../lib/prisma';
import { CreateQuizInput } from '../schemas/quiz.schema';

export async function createQuiz(data: CreateQuizInput) {
  // Prisma "nested create" saves the quiz, its questions and options
  // in one transaction: either everything is saved or nothing is.
  return prisma.quiz.create({
    data: {
      title: data.title,
      questions: {
        create: data.questions.map((question, index) => ({
          type: question.type,
          text: question.text,
          position: index,
          correctBoolean: question.type === 'BOOLEAN' ? question.correctAnswer : null,
          correctText: question.type === 'INPUT' ? question.correctAnswer : null,
          options:
            question.type === 'CHECKBOX'
              ? {
                  create: question.options.map((option, optionIndex) => ({
                    text: option.text,
                    isCorrect: option.isCorrect,
                    position: optionIndex,
                  })),
                }
              : undefined,
        })),
      },
    },
  });
}

export async function getAllQuizzes() {
  const quizzes = await prisma.quiz.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      createdAt: true,
      // Count questions in the database instead of loading them all
      _count: { select: { questions: true } },
    },
  });

  return quizzes.map((quiz) => ({
    id: quiz.id,
    title: quiz.title,
    createdAt: quiz.createdAt,
    questionCount: quiz._count.questions,
  }));
}

// Returns null when the quiz does not exist
export async function getQuizById(id: number) {
  return prisma.quiz.findUnique({
    where: { id },
    include: {
      questions: {
        orderBy: { position: 'asc' },
        include: { options: { orderBy: { position: 'asc' } } },
      },
    },
  });
}

// Returns false when there was nothing to delete.
// Questions and options are removed automatically (onDelete: Cascade).
export async function deleteQuiz(id: number) {
  const result = await prisma.quiz.deleteMany({ where: { id } });
  return result.count > 0;
}
