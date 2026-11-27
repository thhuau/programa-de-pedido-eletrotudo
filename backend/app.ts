import express from 'express';
import { errorHandler } from './middleware/errorHandler.ts';
import { apiRouter } from './routes/apiRouter.ts';

export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use('/api', apiRouter);
  app.use(errorHandler);
  return app;
}
