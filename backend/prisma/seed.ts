import { createQuiz } from '../src/services/quiz.service';
import { prisma } from '../src/lib/prisma';

// Creates one sample quiz that uses all three question types
async function main() {
  const quiz = await createQuiz({
    title: 'JavaScript Basics',
    questions: [
      {
        type: 'BOOLEAN',
        text: 'JavaScript and Java are the same language.',
        correctAnswer: false,
      },
      {
        type: 'INPUT',
        text: 'Which keyword declares a constant variable?',
        correctAnswer: 'const',
      },
      {
        type: 'CHECKBOX',
        text: 'Which of these are JavaScript data types?',
        options: [
          { text: 'string', isCorrect: true },
          { text: 'number', isCorrect: true },
          { text: 'float', isCorrect: false },
          { text: 'boolean', isCorrect: true },
        ],
      },
    ],
  });

  console.log(`Created sample quiz "${quiz.title}" with id ${quiz.id}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
