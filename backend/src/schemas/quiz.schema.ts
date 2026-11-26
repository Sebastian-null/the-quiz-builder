import { z } from 'zod';

// A required, non-empty string (spaces around the text are removed)
const requiredText = (field: string, max: number) =>
  z
    .string({
      error: (issue) =>
        issue.input === undefined ? `${field} is required` : `${field} must be a text`,
    })
    .trim()
    .min(1, `${field} is required`)
    .max(max, `${field} must be at most ${max} characters`);

const booleanQuestionSchema = z.object({
  type: z.literal('BOOLEAN'),
  text: requiredText('Question text', 500),
  correctAnswer: z.boolean({ error: 'Choose True or False as the correct answer' }),
});

const inputQuestionSchema = z.object({
  type: z.literal('INPUT'),
  text: requiredText('Question text', 500),
  correctAnswer: requiredText('Correct answer', 200),
});

const optionSchema = z.object({
  text: requiredText('Option text', 200),
  isCorrect: z.boolean(),
});

const checkboxQuestionSchema = z.object({
  type: z.literal('CHECKBOX'),
  text: requiredText('Question text', 500),
  options: z
    .array(optionSchema, { error: 'Options must be a list' })
    .min(2, 'Add at least 2 options')
    .max(10, 'A question can have at most 10 options')
    .refine((options) => options.some((option) => option.isCorrect), {
      message: 'Mark at least one option as correct',
    })
    .refine(
      // "Apple" and "apple" count as the same option
      (options) => {
        const texts = options.map((option) => option.text.toLowerCase());
        return new Set(texts).size === texts.length;
      },
      { message: 'Options must be different' },
    ),
});

// "type" decides which of the three shapes the question must have
const questionSchema = z.discriminatedUnion('type', [
  booleanQuestionSchema,
  inputQuestionSchema,
  checkboxQuestionSchema,
]);

export const createQuizSchema = z.object(
  {
    title: requiredText('Title', 200),
    questions: z
      .array(questionSchema, { error: 'Questions must be a list' })
      .min(1, 'Add at least one question')
      .max(50, 'A quiz can have at most 50 questions'),
  },
  { error: 'Request body must be a JSON object' },
);

export type CreateQuizInput = z.infer<typeof createQuizSchema>;
