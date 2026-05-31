import { Router } from 'express';
import db from '../db.js';

export const tasksRouter = Router();

// GET /api/tasks?day=3
tasksRouter.get('/', (req, res) => {
  const { day } = req.query;
  if (day) {
    const tasks = db.prepare('SELECT * FROM tasks WHERE day_number = ? ORDER BY sort_order').all(Number(day));
    res.json({ tasks });
  } else {
    const tasks = db.prepare('SELECT * FROM tasks ORDER BY day_number, sort_order').all();
    res.json({ tasks });
  }
});

// GET /api/tasks/today
tasksRouter.get('/today', (_req, res) => {
  const settings = db.prepare('SELECT start_date FROM user_settings WHERE id = 1').get() as { start_date: string } | undefined;
  if (!settings) return res.status(500).json({ error: 'User settings not found' });

  const start = new Date(settings.start_date);
  const today = new Date();
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  if (diffDays < 1 || diffDays > 14) {
    return res.json({ day_number: diffDays, tasks: [], phase: 0, message: 'Outside the 14-day plan window' });
  }

  const dayOfWeek = today.getDay(); // 0=Sun, 6=Sat
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  const tasks = db.prepare(
    'SELECT * FROM tasks WHERE day_number = ? AND (is_weekend_only = 0 OR ? = 1) ORDER BY sort_order'
  ).all(diffDays, isWeekend ? 1 : 0);

  const phase = tasks.length > 0 ? (tasks[0] as any).phase : 0;

  res.json({ day_number: diffDays, tasks, phase, is_weekend: isWeekend });
});

// GET /api/plan — full 14-day plan summary
tasksRouter.get('/plan', (_req, res) => {
  const phases = [
    { phase: 1, label: '技巧突击', days: 'Day 1-4' },
    { phase: 2, label: '量化刷题', days: 'Day 5-10' },
    { phase: 3, label: '实战适配', days: 'Day 11-14' },
  ];

  const result = phases.map(p => {
    const days_detail = db.prepare(`
      SELECT day_number, SUM(planned_minutes) as total_minutes, COUNT(*) as task_count
      FROM tasks WHERE phase = ? GROUP BY day_number ORDER BY day_number
    `).all(p.phase) as any[];

    const modules = db.prepare(
      'SELECT DISTINCT module FROM tasks WHERE phase = ? ORDER BY module'
    ).all(p.phase) as any[];

    return {
      ...p,
      days_detail,
      modules_summary: modules.map((m: any) => m.module),
    };
  });

  const totalTasks = db.prepare('SELECT COUNT(*) as c FROM tasks').get() as any;
  const totalMinutes = db.prepare('SELECT SUM(planned_minutes) as s FROM tasks').get() as any;

  res.json({
    phases: result,
    total_days: 14,
    total_tasks: totalTasks.c,
    total_hours: Math.round((totalMinutes.s || 0) / 60 * 10) / 10,
  });
});

// Fallback GET /api/tasks/today is covered above, but also handle /api/plan from dashboard route
