import 'dotenv/config';

// All settings come from the .env file (see .env.example)
export const config = {
  port: Number(process.env.PORT) || 4000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
};
