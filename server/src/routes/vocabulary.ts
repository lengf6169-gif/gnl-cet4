import { Router } from 'express';
import db from '../db.js';

export const vocabularyRouter = Router();

// GET /api/vocabulary/today — today's word tasks (new + review)
vocabularyRouter.get('/today', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const settings = db.prepare('SELECT start_date FROM user_settings WHERE id = 1').get() as any;
  const start = new Date(settings?.start_date || '2026-05-30');
  const dayNum = Math.floor((new Date().getTime() - start.getTime()) / 86400000) + 1;

  if (dayNum < 1 || dayNum > 14) {
    return res.json({ day_number: dayNum, new_words: [], review_words: [], message: 'Outside plan window' });
  }

  // Phase-based new word count
  let newCount = 30;
  if (dayNum >= 11 && dayNum <= 13) newCount = 20;
  if (dayNum === 14) newCount = 0;

  // Category priority by day phase
  const catPriority = getCategoriesForDay(dayNum);

  // ── Get new words (NOT yet in vocab_learning at all) ──
  let newWords: any[] = [];
  if (newCount > 0) {
    // Try in priority order: first try preferred categories, fall back to any
    for (const cats of [catPriority, ['listening','reading','translation','writing']]) {
      const placeholders = cats.map(() => '?').join(',');
      newWords = db.prepare(`
        SELECT v.* FROM vocabulary v
        WHERE v.category IN (${placeholders})
        AND v.id NOT IN (SELECT word_id FROM vocab_learning)
        ORDER BY v.frequency DESC, v.sort_order
        LIMIT ?
      `).all(...cats, newCount);
      if (newWords.length > 0) break;
    }

    // Register as assigned (learned today, reviewable immediately)
    if (newWords.length > 0) {
      const insert = db.prepare(`
        INSERT OR IGNORE INTO vocab_learning (word_id, learned_date, next_review_date, review_count)
        VALUES (?, ?, date(?, '+1 day'), 0)
      `);
      for (const w of newWords) {
        insert.run(w.id, today, today); // next_review_date = tomorrow
      }
    }
  }

  // ── Get review words (next_review_date <= today AND not mastered) ──
  const reviewWords = db.prepare(`
    SELECT v.*, vl.id as learning_id, vl.review_count, vl.next_review_date
    FROM vocabulary v
    JOIN vocab_learning vl ON v.id = vl.word_id
    WHERE vl.next_review_date <= ? AND vl.mastered = 0
    ORDER BY vl.next_review_date, vl.review_count DESC
    LIMIT 90
  `).all(today) as any[];

  // Stats
  const totalLearned = (db.prepare('SELECT COUNT(DISTINCT word_id) as c FROM vocab_learning WHERE review_count >= 1').get() as any).c;
  const pendingAssigned = (db.prepare('SELECT COUNT(*) as c FROM vocab_learning WHERE review_count = 0').get() as any).c;
  const totalMastered = (db.prepare("SELECT COUNT(*) as c FROM vocab_learning WHERE mastered = 1").get() as any).c;
  const totalWords = (db.prepare('SELECT COUNT(*) as c FROM vocabulary').get() as any).c;

  res.json({
    day_number: dayNum,
    new_words: newWords,
    review_words: reviewWords,
    new_count: newWords.length,
    review_count: reviewWords.length,
    stats: { total_words: totalWords, learned: totalLearned, mastered: totalMastered, pending: pendingAssigned },
  });
});

// PUT /api/vocabulary/review — first review triggers Ebbinghaus: 1d→2d→6d→mastered
vocabularyRouter.put('/review', (req, res) => {
  const { word_id } = req.body;
  if (!word_id) return res.status(400).json({ error: 'word_id required' });

  const today = new Date().toISOString().slice(0, 10);
  const learning = db.prepare('SELECT * FROM vocab_learning WHERE word_id = ? ORDER BY learned_date DESC LIMIT 1').get(word_id) as any;
  if (!learning) {
    // No learning record — create one (first-time review)
    db.prepare(`INSERT INTO vocab_learning (word_id, learned_date, next_review_date, review_count) VALUES (?, ?, date(?, '+1 day'), 1)`).run(word_id, today, today);
    return res.json({ word_id, review_count: 1, next_review_date: new Date(Date.now() + 86400000).toISOString().slice(0, 10), mastered: false });
  }

  const newCount = learning.review_count + 1;
  let interval: number, mastered = 0;
  if (newCount >= 3) { mastered = 1; interval = 999; }
  else if (newCount === 1) { interval = 2; }
  else { interval = 6; }

  const nextDate = mastered ? '2099-01-01' : new Date(Date.now() + interval * 86400000).toISOString().slice(0, 10);
  db.prepare(`UPDATE vocab_learning SET review_count=?, next_review_date=?, last_review_date=?, mastered=? WHERE id=?`).run(newCount, nextDate, today, mastered, learning.id);
  res.json({ word_id, review_count: newCount, next_review_date: mastered ? 'mastered' : nextDate, mastered: mastered === 1 });
});

// PUT /api/vocabulary/master — toggle
vocabularyRouter.put('/master', (req, res) => {
  const { word_id } = req.body;
  if (!word_id) return res.status(400).json({ error: 'word_id required' });
  const vocab = db.prepare('SELECT * FROM vocabulary WHERE id = ?').get(word_id) as any;
  if (!vocab) return res.status(404).json({ error: 'Word not found' });
  const newVal = vocab.mastered ? 0 : 1;
  db.prepare('UPDATE vocabulary SET mastered = ? WHERE id = ?').run(newVal, word_id);
  const learning = db.prepare('SELECT * FROM vocab_learning WHERE word_id = ? ORDER BY learned_date DESC LIMIT 1').get(word_id) as any;
  if (learning) db.prepare('UPDATE vocab_learning SET mastered = ? WHERE id = ?').run(newVal, learning.id);
  res.json({ word_id, mastered: newVal === 1 });
});

// GET /api/vocabulary/all
vocabularyRouter.get('/all', (req, res) => {
  const { category, search, page, limit } = req.query;
  let sql = `SELECT v.*, (SELECT vl.review_count FROM vocab_learning vl WHERE vl.word_id=v.id ORDER BY vl.learned_date DESC LIMIT 1) as review_count FROM vocabulary v WHERE 1=1`;
  const params: any[] = [];
  if (category && category !== 'all') { sql += ' AND v.category = ?'; params.push(category); }
  if (search) { sql += ' AND (v.word LIKE ? OR v.meaning LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  sql += ' ORDER BY v.frequency DESC, v.sort_order';
  const p = Number(page) || 1; const l = Number(limit) || 500;
  sql += ' LIMIT ? OFFSET ?'; params.push(l, (p - 1) * l);
  const words = db.prepare(sql).all(...params);
  const total = (db.prepare('SELECT COUNT(*) as c FROM vocabulary').get() as any).c;
  const categories = (db.prepare('SELECT DISTINCT category FROM vocabulary ORDER BY category').all() as any[]).map((r:any) => r.category);
  res.json({ words, total, categories, page: p });
});

// GET /api/vocabulary/stats
vocabularyRouter.get('/stats', (_req, res) => {
  const total = (db.prepare('SELECT COUNT(*) as c FROM vocabulary').get() as any).c;
  const learned = (db.prepare('SELECT COUNT(DISTINCT word_id) as c FROM vocab_learning WHERE review_count >= 1').get() as any).c;
  const pending = (db.prepare('SELECT COUNT(*) as c FROM vocab_learning WHERE review_count = 0').get() as any).c;
  const mastered = (db.prepare("SELECT COUNT(*) as c FROM vocab_learning WHERE mastered = 1").get() as any).c;
  const today = new Date().toISOString().slice(0, 10);
  const todayReview = (db.prepare("SELECT COUNT(*) as c FROM vocab_learning WHERE next_review_date <= ? AND mastered = 0").get(today) as any).c;
  const todayLearned = (db.prepare("SELECT COUNT(*) as c FROM vocab_learning WHERE learned_date = ?").get(today) as any).c;
  res.json({ total, learned, pending, mastered, today_review: todayReview, today_learned: todayLearned });
});

function getCategoriesForDay(day: number): string[] {
  if (day <= 4) return ['listening'];
  if (day <= 7) return ['listening', 'reading'];
  if (day <= 10) return ['reading', 'translation'];
  return ['translation', 'writing'];
}
