import cors from 'cors';
import express from 'express';
import { config } from './config';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { quizRouter } from './routes/quiz.routes';

export const app = express();

// Allow the frontend (another port = another "origin") to call this API
app.use(cors({ origin: config.frontendUrl }));
// Read JSON request bodies into req.body
app.use(express.json({ limit: '100kb' }));

app.use('/quizzes', quizRouter);

app.use(notFoundHandler);
app.use(errorHandler);
