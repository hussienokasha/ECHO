
import express from 'express';

import { errorHandler } from './common/middlewares/error-handler.middleware';

const app = express();

app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'ECHO API',
    timestamp: new Date().toISOString(),
  });
});

// Must be registered after all routes and middleware.
app.use(errorHandler);

export default app;
