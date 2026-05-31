import { Router } from 'express';
import db from '../db.js';

export const mockResultsRouter = Router();

// GET /api/mock-results
mockResultsRouter.get('/', (_req, res) => {
  const results = db.prepare('SELECT * FROM mock_results ORDER BY exam_date ASC').all() as any[];

  if (results.length === 0) {
    const settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get() as any;
    return res.json({
      results: [],
      trend: {
        listening: [settings?.baseline_listening || 87],
        reading: [settings?.baseline_reading || 132],
        writing_translation: [settings?.baseline_writing || 116],
        total: [settings?.baseline_total || 337],
        dates: ['baseline'],
      },
      latest_total: null,
      pass_probability: null,
    });
  }

  const settings = db.prepare('SELECT * FROM user_settings WHERE id = 1').get() as any;
  const baseline = {
    listening: settings?.baseline_listening || 87,
    reading: settings?.baseline_reading || 132,
    writing_translation: settings?.baseline_writing || 116,
    total: settings?.baseline_total || 337,
  };

  const listening = [baseline.listening, ...results.map(r => r.listening_score)];
  const reading = [baseline.reading, ...results.map(r => r.reading_score)];
  const wt = [baseline.writing_translation, ...results.map(r => r.writing_score + r.translation_score)];
  const total = [baseline.total, ...results.map(r => r.total_score)];
  const dates = ['baseline', ...results.map(r => r.exam_date)];

  const latest = results[results.length - 1];
  const prob = calcPassProbability(latest.total_score, results);

  res.json({
    results,
    trend: { listening, reading, writing_translation: wt, total, dates },
    latest_total: latest.total_score,
    pass_probability: prob,
  });
});

// POST /api/mock-results
mockResultsRouter.post('/', (req, res) => {
  const { exam_date, listening_score, reading_score, writing_score, translation_score, notes } = req.body;

  if (!exam_date || listening_score == null || reading_score == null || writing_score == null || translation_score == null) {
    return res.status(400).json({ error: 'All score fields are required' });
  }

  const total = listening_score + reading_score + writing_score + translation_score;

  // Use the stored total_score column (GENERATED ALWAYS AS STORED in SQLite 3.31+)
  // For older SQLite, we pass total_score explicitly and use a trigger or just compute directly
  const result = db.prepare(`
    INSERT INTO mock_results (exam_date, listening_score, reading_score, writing_score, translation_score, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(exam_date, listening_score, reading_score, writing_score, translation_score, notes || '');

  // Read back to get calculated total_score
  const inserted = db.prepare('SELECT * FROM mock_results WHERE id = ?').get(result.lastInsertRowid) as any;

  res.json(inserted);
});

function calcPassProbability(latestTotal: number, results: any[]): number {
  if (results.length < 2) {
    // With only 1-2 mocks, simple linear projection
    if (results.length === 0) return 0.3;
    const first = results[0].total_score;
    const trend = latestTotal - first;
    // Project if continuing at same rate
    const projected = latestTotal + trend * 0.3;
    return Math.min(1, Math.max(0.05, projected / 500));
  }

  // Calculate trend
  const scores = results.map((r, i) => r.total_score);
  const avgImprovement = (scores[scores.length - 1] - scores[0]) / (scores.length - 1);

  // Project 1 more improvement cycle
  const projected = latestTotal + avgImprovement * 0.5;
  const prob = Math.min(0.95, Math.max(0.05, (projected - 300) / 200));

  // If already above 425, boost probability
  if (latestTotal >= 425) return Math.min(0.98, prob + 0.15);
  if (latestTotal >= 400) return Math.min(0.85, prob + 0.05);

  return Math.round(prob * 100) / 100;
}
