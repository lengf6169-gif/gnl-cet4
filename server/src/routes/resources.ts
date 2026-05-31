import { Router } from 'express';
import db from '../db.js';

export const resourcesRouter = Router();

// GET /api/resources?module=&year=&type=
resourcesRouter.get('/', (req, res) => {
  const { module, year, type } = req.query;

  let sql = 'SELECT * FROM resources WHERE 1=1';
  const params: any[] = [];

  if (module && module !== 'all') {
    sql += ' AND module = ?';
    params.push(module);
  }
  if (year && year !== 'all') {
    sql += ' AND year = ?';
    params.push(Number(year));
  }
  if (type && type !== 'all') {
    sql += ' AND type = ?';
    params.push(type);
  }

  sql += ' ORDER BY year DESC, exam_month DESC, module';

  const resources = db.prepare(sql).all(...params);

  const modules = (db.prepare('SELECT DISTINCT module FROM resources ORDER BY module').all() as any[]).map(r => r.module);
  const years = (db.prepare('SELECT DISTINCT year FROM resources ORDER BY year DESC').all() as any[]).map(r => r.year);

  res.json({ resources, modules, years });
});

// GET /api/resources/:id
resourcesRouter.get('/:id', (req, res) => {
  const resource = db.prepare('SELECT * FROM resources WHERE id = ?').get(Number(req.params.id)) as any;
  if (!resource) return res.status(404).json({ error: 'Resource not found' });

  const contents = db.prepare(
    'SELECT * FROM resource_contents WHERE resource_id = ? ORDER BY sort_order'
  ).all(Number(req.params.id));

  const links = db.prepare(
    'SELECT * FROM resource_links WHERE resource_id = ? ORDER BY sort_order'
  ).all(Number(req.params.id));

  res.json({ ...resource, contents, links });
});
