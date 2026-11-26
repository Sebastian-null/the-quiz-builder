import { z } from 'zod';
import { CreateQuizPayload } from '@/services/types';

export const MAX_QUESTIONS = 50;
export const MAX_OPTIONS = 10;

/*
 * Every question in the form has ALL fields (booleanAnswer, textAnswer, options),
 * even if its type uses only one of them. This way switching the type in the
 * dropdown never breaks the form. We validate and send only the fields that
 * belong to the chosen type.
 */
const optionSchema = z.object({
  text: z.string(),
  isCorrect: z.boolean(),
});

const questionSchema = z
  .object({
    type: z.enum(['BOOLEAN', 'INPUT', 'CHECKBOX']),
    text: z.string().trim().min(1, 'Question text is required').max(500, 'Max 500 characters'),
    // Radio buttons give strings, so "" means "nothing chosen yet"
    booleanAnswer: z.enum(['true', 'false', '']),
    textAnswer: z.string(),
    options: z.array(optionSchema),
  })
  .superRefine((question, ctx) => {
    if (question.type === 'BOOLEAN' && question.booleanAnswer === '') {
      ctx.addIssue({
        code: 'custom',
        path: ['booleanAnswer'],
        message: 'Choose the correct answer',
      });
    }

    if (question.type === 'INPUT') {
      const answer = question.textAnswer.trim();
      if (!answer) {
        ctx.addIssue({
          code: 'custom',
          path: ['textAnswer'],
          message: 'Correct answer is required',
        });
      } else if (answer.length > 200) {
        ctx.addIssue({ code: 'custom', path: ['textAnswer'], message: 'Max 200 characters' });
      }
    }

    if (question.type === 'CHECKBOX') {
      question.options.forEach((option, index) => {
        const text = option.text.trim();
        if (!text) {
          ctx.addIssue({
            code: 'custom',
            path: ['options', index, 'text'],
            message: 'Option text is required',
          });
        } else if (text.length > 200) {
          ctx.addIssue({
            code: 'custom',
            path: ['options', index, 'text'],
            message: 'Max 200 characters',
          });
        }
      });

      if (question.options.length < 2) {
        ctx.addIssue({ code: 'custom', path: ['options'], message: 'Add at least 2 options' });
      } else if (!question.options.some((option) => option.isCorrect)) {
        ctx.addIssue({
          code: 'custom',
          path: ['options'],
          message: 'Mark at least one option as correct',
        });
      }
    }
  });

export const quizFormSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Max 200 characters'),
  questions: z
    .array(questionSchema)
    .min(1, 'Add at least one question')
    .max(MAX_QUESTIONS, `Max ${MAX_QUESTIONS} questions`),
});

export type QuizFormValues = z.infer<typeof quizFormSchema>;
export type QuestionFormValues = z.infer<typeof questionSchema>;

export function createEmptyQuestion(): QuestionFormValues {
  return {
    type: 'BOOLEAN',
    text: '',
    booleanAnswer: '',
    textAnswer: '',
    options: [createEmptyOption(), createEmptyOption()],
  };
}

export function createEmptyOption() {
  return { text: '', isCorrect: false };
}

// Converts form values into the body that POST /quizzes expects
export function toCreateQuizPayload(values: QuizFormValues): CreateQuizPayload {
  return {
    title: values.title,
    questions: values.questions.map((question) => {
      switch (question.type) {
        case 'BOOLEAN':
          return {
            type: 'BOOLEAN',
            text: question.text,
            correctAnswer: question.booleanAnswer === 'true',
          };
        case 'INPUT':
          return { type: 'INPUT', text: question.text, correctAnswer: question.textAnswer.trim() };
        case 'CHECKBOX':
          return {
            type: 'CHECKBOX',
            text: question.text,
            options: question.options.map((option) => ({
              text: option.text.trim(),
              isCorrect: option.isCorrect,
            })),
          };
      }
    }),
  };
}
