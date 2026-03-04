import { Router, Request, Response } from 'express';
import db from '../db';

const router = Router();

// GET /api/departments
router.get('/departments', (_req: Request, res: Response) => {
  const departments = db.prepare('SELECT * FROM departments ORDER BY sort_order').all();
  res.json(departments);
});

// GET /api/events
router.get('/events', (req: Request, res: Response) => {
  let query = `
    SELECT e.*, d.name as department_name, d.color as department_color
    FROM events e
    JOIN departments d ON e.department_id = d.id
  `;
  const conditions: string[] = [];
  const params: any[] = [];

  if (req.query.department_id) {
    const ids = (req.query.department_id as string).split(',').map(Number);
    conditions.push(`e.department_id IN (${ids.map(() => '?').join(',')})`);
    params.push(...ids);
  }

  if (req.query.from) {
    conditions.push('e.end_date >= ?');
    params.push(req.query.from);
  }

  if (req.query.to) {
    conditions.push('e.start_date <= ?');
    params.push(req.query.to);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY d.sort_order, e.start_date';

  const events = db.prepare(query).all(...params);
  res.json(events);
});

// POST /api/events
router.post('/events', (req: Request, res: Response) => {
  const { title, description, department_id, start_date, end_date, progress } = req.body;

  if (!title || !department_id || !start_date || !end_date) {
    res.status(400).json({ error: 'Missing required fields: title, department_id, start_date, end_date' });
    return;
  }

  const result = db.prepare(
    `INSERT INTO events (title, description, department_id, start_date, end_date, progress)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(title, description || '', department_id, start_date, end_date, progress || 0);

  const event = db.prepare(
    `SELECT e.*, d.name as department_name, d.color as department_color
     FROM events e JOIN departments d ON e.department_id = d.id
     WHERE e.id = ?`
  ).get(result.lastInsertRowid);

  res.status(201).json(event);
});

// PUT /api/events/:id
router.put('/events/:id', (req: Request, res: Response) => {
  const { title, description, department_id, start_date, end_date, progress } = req.body;
  const { id } = req.params;

  if (!title || !department_id || !start_date || !end_date) {
    res.status(400).json({ error: 'Missing required fields' });
    return;
  }

  const result = db.prepare(
    `UPDATE events SET title = ?, description = ?, department_id = ?, start_date = ?, end_date = ?, progress = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(title, description || '', department_id, start_date, end_date, progress || 0, id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  const event = db.prepare(
    `SELECT e.*, d.name as department_name, d.color as department_color
     FROM events e JOIN departments d ON e.department_id = d.id
     WHERE e.id = ?`
  ).get(id);

  res.json(event);
});

// PATCH /api/events/:id
router.patch('/events/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates: string[] = [];
  const params: any[] = [];

  const allowedFields = ['title', 'description', 'department_id', 'start_date', 'end_date', 'progress'];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);
      params.push(req.body[field]);
    }
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  updates.push("updated_at = datetime('now')");
  params.push(id);

  const result = db.prepare(`UPDATE events SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  const event = db.prepare(
    `SELECT e.*, d.name as department_name, d.color as department_color
     FROM events e JOIN departments d ON e.department_id = d.id
     WHERE e.id = ?`
  ).get(id);

  res.json(event);
});

// DELETE /api/events/:id
router.delete('/events/:id', (req: Request, res: Response) => {
  const result = db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);

  if (result.changes === 0) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  res.status(204).send();
});

export default router;
