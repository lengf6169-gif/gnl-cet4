import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { tasksRouter } from './routes/tasks.js';
import { checkinsRouter } from './routes/checkins.js';
import { sessionsRouter } from './routes/sessions.js';
import { resourcesRouter } from './routes/resources.js';
import { mockResultsRouter } from './routes/mockResults.js';
import { dashboardRouter } from './routes/dashboard.js';
import { vocabularyRouter } from './routes/vocabulary.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // Static files for audio
  app.use('/audio', express.static(path.join(__dirname, '..', 'public', 'audio')));

  // API routes
  app.use('/api/tasks', tasksRouter);
  app.use('/api/checkins', checkinsRouter);
  app.use('/api/sessions', sessionsRouter);
  app.use('/api/resources', resourcesRouter);
  app.use('/api/mock-results', mockResultsRouter);
  app.use('/api/vocabulary', vocabularyRouter);
  app.use('/api', dashboardRouter);

  // Production: serve built client
  const clientDist = path.join(__dirname, '..', '..', 'client', 'dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    // SPA fallback
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) return; // already handled above
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  return app;
}
