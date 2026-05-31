import { Router } from 'express';
import db from '../db.js';

export const checkinsRouter = Router();

function getDayNumber(): number {
  const settings = db.prepare('SELECT start_date FROM user_settings WHERE id = 1').get() as { start_date: string } | undefined;
  if (!settings) return 1;
  const start = new Date(settings.start_date);
  const today = new Date();
  return Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

function isWeekend(): boolean {
  const day = new Date().getDay();
  return day === 0 || day === 6;
}

// GET /api/checkins?date=YYYY-MM-DD
checkinsRouter.get('/', (req, res) => {
  const checkDate = (req.query.date as string) || new Date().toISOString().slice(0, 10);
  const dayNum = getDayNumber();
  const weekend = isWeekend();

  // Get tasks for this day
  const tasks = db.prepare(
    'SELECT * FROM tasks WHERE day_number = ? AND (is_weekend_only = 0 OR ? = 1) ORDER BY sort_order'
  ).all(dayNum, weekend ? 1 : 0) as any[];

  // Get check-ins for this date
  const checkins = db.prepare(`
    SELECT c.*, t.title as task_title, t.module as task_module, t.planned_minutes as task_planned_minutes
    FROM check_ins c JOIN tasks t ON c.task_id = t.id
    WHERE c.check_date = ?
  `).all(checkDate) as any[];

  // If no check-ins exist yet, create them
  if (checkins.length === 0 && tasks.length > 0) {
    const insert = db.prepare(
      'INSERT OR IGNORE INTO check_ins (task_id, check_date, status) VALUES (?, ?, ?)'
    );
    for (const task of tasks) {
      insert.run(task.id, checkDate, 'pending');
    }
    // Re-query
    const newCheckins = db.prepare(`
      SELECT c.*, t.title as task_title, t.module as task_module, t.planned_minutes as task_planned_minutes
      FROM check_ins c JOIN tasks t ON c.task_id = t.id
      WHERE c.check_date = ?
    `).all(checkDate) as any[];

    const completed = newCheckins.filter(c => c.status === 'completed').length;
    res.json({
      date: checkDate,
      day_number: dayNum,
      checkins: newCheckins,
      completed_count: completed,
      total_count: newCheckins.length,
      all_completed: completed === newCheckins.length && newCheckins.length > 0,
    });
    return;
  }

  const completed = checkins.filter(c => c.status === 'completed').length;
  res.json({
    date: checkDate,
    day_number: dayNum,
    checkins,
    completed_count: completed,
    total_count: checkins.length,
    all_completed: completed === checkins.length && checkins.length > 0,
  });
});

// POST /api/checkins
checkinsRouter.post('/', (req, res) => {
  const { task_id, check_date, quality } = req.body;
  if (!task_id) return res.status(400).json({ error: 'task_id required' });

  const date = check_date || new Date().toISOString().slice(0, 10);

  // Toggle: if already completed, un-complete; otherwise complete
  const existing = db.prepare(
    'SELECT * FROM check_ins WHERE task_id = ? AND check_date = ?'
  ).get(task_id, date) as any;

  let newStatus: string;
  if (existing && existing.status === 'completed') {
    db.prepare('UPDATE check_ins SET status = ?, completed_at = NULL WHERE id = ?').run('pending', existing.id);
    newStatus = 'pending';
  } else if (existing) {
    db.prepare('UPDATE check_ins SET status = ?, completed_at = ? WHERE id = ?').run('completed', new Date().toISOString(), existing.id);
    newStatus = 'completed';
  } else {
    // Create check-in if it doesn't exist
    db.prepare('INSERT INTO check_ins (task_id, check_date, status, completed_at, quality) VALUES (?, ?, ?, ?, ?)').run(task_id, date, 'completed', new Date().toISOString(), quality || 'normal');
    newStatus = 'completed';
  }

  // Check if all tasks for today are completed
  const dayNum = getDayNumber();
  const weekend = isWeekend();
  const tasks = db.prepare(
    'SELECT id FROM tasks WHERE day_number = ? AND (is_weekend_only = 0 OR ? = 1)'
  ).all(dayNum, weekend ? 1 : 0) as any[];

  const taskIds = tasks.map(t => t.id);
  const completedCount = db.prepare(
    `SELECT COUNT(*) as c FROM check_ins WHERE check_date = ? AND task_id IN (${taskIds.join(',')}) AND status = 'completed'`
  ).get(date) as any;

  const allDone = completedCount.c === taskIds.length && taskIds.length > 0;

  // Calculate streak
  const streak = calcStreak();

  res.json({
    id: existing?.id || null,
    status: newStatus,
    streak: streak.current_streak,
    all_completed_today: allDone,
    celebration: allDone,
  });
});

// GET /api/checkins/streak
checkinsRouter.get('/streak', (_req, res) => {
  res.json(calcStreak());
});

// GET /api/checkins/calendar?month=2025-06
checkinsRouter.get('/calendar', (req, res) => {
  const month = (req.query.month as string) || new Date().toISOString().slice(0, 7);

  // Get all dates in this month that have check-ins
  const rows = db.prepare(`
    SELECT c.check_date, COUNT(*) as total,
           SUM(CASE WHEN c.status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM check_ins c
    WHERE c.check_date LIKE ?
    GROUP BY c.check_date
    ORDER BY c.check_date
  `).all(month + '%') as any[];

  const settings = db.prepare('SELECT start_date FROM user_settings WHERE id = 1').get() as any;
  const startDate = settings?.start_date || '2025-06-01';

  const days = rows.map(row => ({
    date: row.check_date,
    day_number: Math.floor((new Date(row.check_date).getTime() - new Date(startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1,
    status: row.completed === row.total ? 'completed' : row.completed > 0 ? 'partial' : 'pending',
    completion_pct: row.total > 0 ? Math.round((row.completed / row.total) * 100) : 0,
  }));

  res.json({ month, days });
});

function calcStreak() {
  // Get all check-in dates with completion status
  const rows = db.prepare(`
    SELECT check_date,
           COUNT(*) as total,
           SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM check_ins
    GROUP BY check_date
    ORDER BY check_date DESC
  `).all() as any[];

  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  let todayCompleted = false;

  const today = new Date().toISOString().slice(0, 10);

  for (let i = 0; i < rows.length; i++) {
    const date = rows[i].check_date;
    const isFullComplete = rows[i].completed === rows[i].total && rows[i].total > 0;

    if (i === 0 && date === today) {
      todayCompleted = isFullComplete;
      if (isFullComplete) {
        currentStreak = 1;
        tempStreak = 1;
      }
      continue;
    }

    if (i === 0 && date !== today) {
      // Today not yet checked in, previous day continues streak
      if (isFullComplete) {
        currentStreak = 1;
        tempStreak = 1;
      }
      continue;
    }

    // Check consecutive days
    const prevDate = new Date(date);
    const thisDate = new Date(rows[i - 1].check_date);
    const diffDays = Math.round((thisDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));

    if (isFullComplete && diffDays === 1 && currentStreak > 0) {
      currentStreak++;
    } else if (isFullComplete && currentStreak === 0) {
      currentStreak = 1;
    } else if (!isFullComplete || diffDays > 1) {
      if (currentStreak > longestStreak) longestStreak = currentStreak;
      currentStreak = 0;
    }
  }

  if (currentStreak > longestStreak) longestStreak = currentStreak;

  // Also count temp streak from end
  for (let i = 0; i < rows.length; i++) {
    const isFull = rows[i].completed === rows[i].total && rows[i].total > 0;
    if (i === 0 && isFull) { tempStreak = 1; continue; }
    if (i === 0 && !isFull) break;
    if (isFull) {
      const prev = new Date(rows[i - 1].check_date);
      const curr = new Date(rows[i].check_date);
      const diff = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
      if (diff === 1) tempStreak++;
      else break;
    } else break;
  }

  const totalCompletedDays = rows.filter(r => r.completed === r.total && r.total > 0).length;

  return {
    current_streak: tempStreak,
    longest_streak: Math.max(longestStreak, tempStreak),
    today_completed: todayCompleted,
    total_completed_days: totalCompletedDays,
    total_days_elapsed: getDayNumber() - 1,
  };
}
