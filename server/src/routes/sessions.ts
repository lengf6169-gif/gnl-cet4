import { Router } from 'express';
import db from '../db.js';

export const sessionsRouter = Router();

// POST /api/sessions — start a new session
sessionsRouter.post('/', (req, res) => {
  const { task_id, planned_minutes } = req.body;
  const start_time = new Date().toISOString();

  const result = db.prepare(
    'INSERT INTO study_sessions (task_id, start_time, planned_minutes) VALUES (?, ?, ?)'
  ).run(task_id || null, start_time, planned_minutes || 25);

  res.json({
    id: result.lastInsertRowid,
    start_time,
    planned_minutes: planned_minutes || 25,
  });
});

// PUT /api/sessions/:id — end a session
sessionsRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const { end_time, completed, notes } = req.body;

  const session = db.prepare('SELECT * FROM study_sessions WHERE id = ?').get(Number(id)) as any;
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const end = end_time || new Date().toISOString();
  const startMs = new Date(session.start_time).getTime();
  const endMs = new Date(end).getTime();
  const actual_minutes = Math.round((endMs - startMs) / 60000);

  db.prepare(
    'UPDATE study_sessions SET end_time = ?, actual_minutes = ?, completed = ?, notes = ? WHERE id = ?'
  ).run(end, actual_minutes, completed ? 1 : 0, notes || '', Number(id));

  res.json({ id: Number(id), actual_minutes, completed: completed ? 1 : 0 });
});

// GET /api/sessions?from=&to=
sessionsRouter.get('/', (req, res) => {
  const from = (req.query.from as string) || new Date().toISOString().slice(0, 10);
  const to = (req.query.to as string) || new Date().toISOString().slice(0, 10);

  const sessions = db.prepare(`
    SELECT s.*, t.title as task_title
    FROM study_sessions s
    LEFT JOIN tasks t ON s.task_id = t.id
    WHERE s.start_time >= ? AND s.start_time < ?
    ORDER BY s.start_time DESC
  `).all(from + 'T00:00:00.000Z', to + 'T23:59:59.999Z') as any[];

  // Ensure completed is number for JSON
  const cleaned = sessions.map(s => ({ ...s, completed: Number(s.completed) }));

  const actualTotal = cleaned.reduce((sum, s) => sum + (s.actual_minutes || 0), 0);
  const plannedTotal = cleaned.reduce((sum, s) => sum + (s.planned_minutes || 0), 0);

  res.json({
    sessions: cleaned,
    total_actual_minutes: actualTotal,
    total_planned_minutes: plannedTotal,
    completion_rate: plannedTotal > 0 ? Math.round((actualTotal / plannedTotal) * 100) / 100 : 0,
  });
});

// GET /api/sessions/today
sessionsRouter.get('/today', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);

  const sessions = db.prepare(`
    SELECT s.*, t.title as task_title
    FROM study_sessions s
    LEFT JOIN tasks t ON s.task_id = t.id
    WHERE s.start_time >= ? AND s.start_time < ?
    ORDER BY s.start_time DESC
  `).all(today + 'T00:00:00.000Z', today + 'T23:59:59.999Z') as any[];

  const cleaned = sessions.map(s => ({ ...s, completed: Number(s.completed) }));

  const actual = cleaned.reduce((sum, s) => sum + (s.actual_minutes || 0), 0);

  // Get today's plan
  const settings = db.prepare('SELECT start_date FROM user_settings WHERE id = 1').get() as any;
  const start = new Date(settings?.start_date || '2025-06-01');
  const dayNum = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const weekend = [0, 6].includes(new Date().getDay());
  const tasks = db.prepare(
    'SELECT SUM(planned_minutes) as total FROM tasks WHERE day_number = ? AND (is_weekend_only = 0 OR ? = 1)'
  ).get(dayNum > 14 ? 14 : dayNum, weekend ? 1 : 0) as any;

  const planned = tasks?.total || 0;

  res.json({
    sessions: cleaned,
    today_actual_minutes: actual,
    today_planned_minutes: planned,
    remaining_minutes: Math.max(0, planned - actual),
  });
});
