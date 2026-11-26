import { Router } from 'express';
import { createQuizSchema } from '../schemas/quiz.schema';
import * as quizService from '../services/quiz.service';

export const quizRouter = Router();

// Biggest value a PostgreSQL "integer" column can hold
const MAX_DB_INT = 2_147_483_647;

// Turns "/quizzes/:id" into a number. Returns null for things like "abc", "-1" or a too big number.
function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_DB_INT ? id : null;
}

// POST /quizzes – create a new quiz
quizRouter.post('/', async (req, res) => {
  const result = createQuizSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      message: 'Validation failed',
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  const quiz = await quizService.createQuiz(result.data);
  res.status(201).json(quiz);
});

// GET /quizzes – list of all quizzes with titles and number of questions
quizRouter.get('/', async (_req, res) => {
  const quizzes = await quizService.getAllQuizzes();
  res.json(quizzes);
});

// GET /quizzes/:id – full quiz with all questions
quizRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: 'Invalid quiz id' });
    return;
  }

  const quiz = await quizService.getQuizById(id);
  if (!quiz) {
    res.status(404).json({ message: 'Quiz not found' });
    return;
  }

  res.json(quiz);
});

// DELETE /quizzes/:id – delete a quiz
quizRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: 'Invalid quiz id' });
    return;
  }

  const deleted = await quizService.deleteQuiz(id);
  if (!deleted) {
    res.status(404).json({ message: 'Quiz not found' });
    return;
  }

  res.status(204).send();
});
