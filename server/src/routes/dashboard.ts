import { Router } from 'express';
import db from '../db.js';

export const dashboardRouter = Router();

// GET /api/dashboard
dashboardRouter.get('/dashboard', (_req, res) => {
  const settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get() as any;
  if (!settings) return res.status(500).json({ error: 'User settings not found' });

  const start = new Date(settings.start_date);
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);
  const dayDiff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const currentDay = Math.max(1, Math.min(14, dayDiff));
  const weekend = [0, 6].includes(today.getDay());

  // Phase
  let phase = 1;
  let phaseLabel = '技巧突击';
  if (currentDay >= 11) { phase = 3; phaseLabel = '实战适配'; }
  else if (currentDay >= 5) { phase = 2; phaseLabel = '量化刷题'; }

  // Today's tasks
  const tasks = db.prepare(
    'SELECT * FROM tasks WHERE day_number = ? AND (is_weekend_only = 0 OR ? = 1) ORDER BY sort_order'
  ).all(currentDay, weekend ? 1 : 0) as any[];

  // Today's check-ins
  const taskIds = tasks.map(t => t.id);
  let completedTasks = 0;
  if (taskIds.length > 0) {
    const completed = db.prepare(
      `SELECT COUNT(*) as c FROM check_ins WHERE check_date = ? AND task_id IN (${taskIds.join(',')}) AND status = 'completed'`
    ).get(todayStr) as any;
    completedTasks = completed.c;
  }

  // Streak
  const allDays = db.prepare(`
    SELECT check_date, COUNT(*) as total,
           SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
    FROM check_ins GROUP BY check_date ORDER BY check_date DESC
  `).all() as any[];

  let currentStreak = 0;
  let longestStreak = 0;
  let todayCompleted = taskIds.length > 0 && completedTasks === taskIds.length;

  for (let i = 0; i < allDays.length; i++) {
    const isFull = allDays[i].completed === allDays[i].total && allDays[i].total > 0;
    if (i === 0 && isFull) currentStreak = 1;
    else if (i > 0 && isFull) {
      const prevD = new Date(allDays[i - 1].check_date);
      const thisD = new Date(allDays[i].check_date);
      const diff = Math.round((prevD.getTime() - thisD.getTime()) / 86400000);
      if (diff === 1) currentStreak++;
      else { if (currentStreak > longestStreak) longestStreak = currentStreak; currentStreak = 0; }
    }
  }
  if (currentStreak > longestStreak) longestStreak = currentStreak;

  // Study time
  const todaySessions = db.prepare(
    "SELECT COALESCE(SUM(actual_minutes), 0) as m FROM study_sessions WHERE start_time >= ? AND start_time < ?"
  ).get(todayStr + 'T00:00:00.000Z', todayStr + 'T23:59:59.999Z') as any;

  const allSessions = db.prepare(
    "SELECT COALESCE(SUM(actual_minutes), 0) as m FROM study_sessions"
  ).get() as any;

  const totalMinutes = allSessions.m || 0;
  const avgDaily = currentDay > 1 ? Math.round(totalMinutes / (currentDay - 1)) : totalMinutes;

  // Mock results
  const mockResults = db.prepare('SELECT * FROM mock_results ORDER BY exam_date ASC').all() as any[];
  const latestMock = mockResults.length > 0 ? mockResults[mockResults.length - 1] : null;

  // ═══ NEW: Dynamic pass probability ═══
  // Weighted scoring based on task completion rates
  let passProb = calcPassProbability(currentDay, tasks, completedTasks, latestMock, mockResults);
  let probBreakdown = getProbBreakdown(currentDay, tasks, completedTasks, latestMock);

  // Next mock day
  const nextMock = db.prepare(
    "SELECT day_number FROM tasks WHERE module = 'mock_exam' AND day_number >= ? ORDER BY day_number LIMIT 1"
  ).get(currentDay) as any;

  // Overall progress
  const allTasks = db.prepare('SELECT COUNT(*) as c FROM tasks').get() as any;
  const totalCompletedTasks = (db.prepare("SELECT COUNT(*) as c FROM check_ins WHERE status = 'completed'").get() as any).c;

  // Days fully completed
  const fullyCompletedDays = allDays.filter(d => d.completed === d.total && d.total > 0).length;

  res.json({
    current_day: currentDay,
    current_phase: phase,
    phase_label: phaseLabel,
    today: {
      date: todayStr,
      day_number: currentDay,
      completed_tasks: completedTasks,
      total_tasks: taskIds.length,
      completion_pct: taskIds.length > 0 ? Math.round((completedTasks / taskIds.length) * 100) : 0,
      is_weekend: weekend,
    },
    streak: {
      current: currentStreak,
      longest: longestStreak,
    },
    study_time: {
      today_minutes: todaySessions.m || 0,
      total_minutes: totalMinutes,
      avg_daily_minutes: avgDaily,
    },
    mock: {
      latest_total: latestMock?.total_score || null,
      pass_probability: passProb ? Math.round(passProb * 100) / 100 : null,
      prob_breakdown: probBreakdown,
      mock_count: mockResults.length,
      next_mock_day: nextMock?.day_number || null,
    },
    overall_progress: {
      days_completed: fullyCompletedDays,
      days_total: 14,
      completion_pct: Math.round((fullyCompletedDays / 14) * 100),
      tasks_completed: totalCompletedTasks,
      tasks_total: allTasks.c,
    },
  });
});

// GET /api/plan
dashboardRouter.get('/plan', (_req, res) => {
  const phases = [
    { phase: 1, label: '技巧突击', days: 'Day 1-4' },
    { phase: 2, label: '量化刷题', days: 'Day 5-10' },
    { phase: 3, label: '实战适配', days: 'Day 11-14' },
  ];

  const result = phases.map(p => {
    const days = db.prepare(
      'SELECT day_number, SUM(planned_minutes) as total_minutes, COUNT(*) as task_count FROM tasks WHERE phase = ? GROUP BY day_number ORDER BY day_number'
    ).all(p.phase) as any[];

    const modules = db.prepare(
      'SELECT DISTINCT module FROM tasks WHERE phase = ? ORDER BY module'
    ).all(p.phase).map((r: any) => r.module);

    return { ...p, days_detail: days, modules_summary: modules };
  });

  const total = db.prepare('SELECT COUNT(*) as c FROM tasks').get() as any;

  res.json({
    phases: result,
    total_days: 14,
    total_tasks: total.c,
    total_hours: Math.round(((db.prepare('SELECT SUM(planned_minutes) as h FROM tasks').get() as any)?.h || 0) / 60 * 10) / 10,
  });
});

// ═══ Probability Helpers ═══

function calcPassProbability(
  currentDay: number, tasks: any[], completedTasks: number, latestMock: any, mockResults: any[]
): number {
  // ── Core insight ──
  // Listening is the #1 lever for 小明 (87→150 gap)
  // Vocabulary is #2 (1500→2500 words for reading comprehension)
  // One-day completion is optimistic; historical streak is the real predictor
  // Mock exam is the gold standard, but only available after Day 5

  // Get today's per-module completion
  const listeningTasks = tasks.filter((t: any) => t.module === 'listening').length;
  const vocabTasks = tasks.filter((t: any) => t.module === 'vocabulary').length;
  const readingTasks = tasks.filter((t: any) => t.module === 'reading').length;
  const totalToday = tasks.length;

  // Calculate historical consistency (more predictive than one-day)
  const historicalDays = Math.max(1, currentDay - 1);
  const allCompletedAllTime = (db.prepare("SELECT COUNT(*) as c FROM check_ins WHERE status='completed'").get() as any).c;
  const allTasksAllTime = (db.prepare('SELECT COUNT(*) as c FROM tasks WHERE day_number <= ?').get(currentDay) as any).c;
  const historicalRate = allTasksAllTime > 0 ? allCompletedAllTime / allTasksAllTime : 0;

  // ── Base: 15% (reduced - base shouldn't give false confidence) ──
  let prob = 0.15;

  // ── Historical consistency: up to 20% ──
  // This is the REAL predictor - if 小明 has been completing tasks every day
  prob += Math.min(0.20, historicalRate * 0.25);

  // ── Listening: up to 25% (biggest lever, but ONLY if actually doing intensive listening) ──
  const listenCompletions = db.prepare(`
    SELECT COUNT(*) as c, SUM(CASE WHEN quality='intensive' THEN 1 ELSE 0 END) as intensive
    FROM check_ins WHERE task_id IN (SELECT id FROM tasks WHERE module='listening' AND day_number <= ?) AND status='completed'
  `).get(currentDay) as any;
  const totalListenTasks = db.prepare('SELECT COUNT(*) as c FROM tasks WHERE module=? AND day_number<=?').get('listening', currentDay) as any;
  const listenRate = totalListenTasks.c > 0 ? listenCompletions.c / totalListenTasks.c : 0;
  const intensiveRate = listenCompletions.c > 0 ? listenCompletions.intensive / listenCompletions.c : 0;
  // Weight: completion 0.15 + quality bonus 0.10 if intensive > 50%
  prob += Math.min(0.15, listenRate * 0.18);
  prob += Math.min(0.10, intensiveRate * 0.12);

  // ── Vocabulary: up to 15% ──
  const totalVocabLearned = (db.prepare('SELECT COUNT(DISTINCT word_id) as c FROM vocab_learning WHERE review_count >= 1').get() as any).c;
  const vocabTarget = currentDay * 30; // expected words per day
  const vocabRate = Math.min(1, totalVocabLearned / Math.max(1, vocabTarget));
  prob += vocabRate * 0.15;

  // ── Reading: up to 8% ──
  const readingRate = readingTasks > 0 ? Math.min(1, completedTasks / Math.max(1, readingTasks)) : historicalRate;
  prob += readingRate * 0.08;

  // ── Mock exam: up to 12% (gold standard, available Day 5+) ──
  if (latestMock && mockResults.length > 0) {
    // Weight increases with more mocks: 1 mock = 0.04, 3 mocks = 0.08, 5+ = 0.12
    const mockWeight = Math.min(0.12, mockResults.length * 0.03);
    const mockScore = latestMock.total_score;
    // Score contribution: 300→0%, 380→0.4, 425→0.7, 460→1.0
    const scoreFactor = Math.max(0, Math.min(1, (mockScore - 300) / 160));
    prob += mockWeight * scoreFactor;

    // Bonus: if any mock already exceeded 425, +3% confidence
    const anyPassed = mockResults.some((r: any) => r.total_score >= 425);
    if (anyPassed) prob += 0.03;
  }

  // ── Day progression bonus (cumulative learning effect): up to 5% ──
  prob += Math.min(0.05, (currentDay / 14) * 0.06);

  // ── Quality penalty: if listening tasks completed but with casual quality ──
  const casualCount = (db.prepare(
    "SELECT COUNT(*) as c FROM check_ins WHERE quality='casual' AND task_id IN (SELECT id FROM tasks WHERE module='listening')"
  ).get() as any).c;
  if (casualCount > 0 && listenCompletions.c > 0) {
    prob -= Math.min(0.05, (casualCount / listenCompletions.c) * 0.08);
  }

  // ── Caps ──
  // Day 1-4 max: 65% (too early for high confidence without mock data)
  // Day 5-10 max: 85%
  // Day 11-14 max: 95%
  const maxProb = currentDay <= 4 ? 0.65 : currentDay <= 10 ? 0.85 : 0.95;
  prob = Math.max(0.05, Math.min(maxProb, prob));

  return Math.round(prob * 100) / 100;
}

function getProbBreakdown(currentDay: number, tasks: any[], completedTasks: number, latestMock: any) {
  const allCompletedAllTime = (db.prepare("SELECT COUNT(*) as c FROM check_ins WHERE status='completed'").get() as any).c;
  const allTasksAllTime = (db.prepare(`SELECT COUNT(*) as c FROM tasks WHERE day_number <= ?`).get(currentDay) as any).c;
  const historicalRate = allTasksAllTime > 0 ? allCompletedAllTime / allTasksAllTime : 0;

  const listenCompletions = (db.prepare(
    "SELECT COUNT(*) as c FROM check_ins WHERE task_id IN (SELECT id FROM tasks WHERE module='listening' AND day_number <= ?) AND status='completed'"
  ).get(currentDay) as any).c;
  const totalListen = (db.prepare("SELECT COUNT(*) as c FROM tasks WHERE module='listening' AND day_number <= ?").get(currentDay) as any).c;
  const listenRate = totalListen > 0 ? listenCompletions / totalListen : 0;

  const totalVocabLearned = (db.prepare('SELECT COUNT(DISTINCT word_id) as c FROM vocab_learning WHERE review_count >= 1').get() as any).c;
  const vocabRate = Math.min(1, totalVocabLearned / Math.max(1, currentDay * 30));

  const readingTasks = tasks.filter((t: any) => t.module === 'reading').length;
  const readingRate = readingTasks > 0 ? Math.min(1, completedTasks / Math.max(1, readingTasks)) : historicalRate;

  const mockResults = db.prepare('SELECT * FROM mock_results ORDER BY exam_date ASC').all() as any[];
  const mockRate = latestMock ? Math.min(1, Math.max(0, (latestMock.total_score - 300) / 160)) : 0;

  return {
    base: 0.15,
    historical: { weight: 0.20, completed: Math.min(1, historicalRate * 1.25), label: '历史坚持' },
    listening: { weight: 0.25, completed: listenRate, label: '听力打卡' },
    vocabulary: { weight: 0.15, completed: vocabRate, label: '单词打卡' },
    reading: { weight: 0.08, completed: readingRate, label: '阅读打卡' },
    mock: { weight: 0.12, completed: mockRate, label: '模考分数' },
    progression: { weight: 0.05, completed: currentDay / 14, label: '进度积累' },
  };
}
