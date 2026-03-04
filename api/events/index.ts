import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../_db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = await getDb();

  if (req.method === 'GET') {
    const { department_id, from, to } = req.query;

    let query = `
      SELECT e.*, d.name as department_name, d.color as department_color
      FROM events e
      JOIN departments d ON e.department_id = d.id
    `;
    const conditions: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (department_id) {
      const ids = (department_id as string).split(',').map(Number);
      const placeholders = ids.map((_, i) => `$${paramIndex + i}`).join(',');
      conditions.push(`e.department_id IN (${placeholders})`);
      params.push(...ids);
      paramIndex += ids.length;
    }

    if (from) {
      conditions.push(`e.end_date >= $${paramIndex}`);
      params.push(from);
      paramIndex++;
    }

    if (to) {
      conditions.push(`e.start_date <= $${paramIndex}`);
      params.push(to);
      paramIndex++;
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY d.sort_order, e.start_date';

    const events = await sql(query, params);
    return res.json(events);
  }

  if (req.method === 'POST') {
    const { title, description, department_id, start_date, end_date, progress } = req.body;

    if (!title || !department_id || !start_date || !end_date) {
      return res.status(400).json({ error: 'Missing required fields: title, department_id, start_date, end_date' });
    }

    const result = await sql`
      INSERT INTO events (title, description, department_id, start_date, end_date, progress)
      VALUES (${title}, ${description || ''}, ${department_id}, ${start_date}, ${end_date}, ${progress || 0})
      RETURNING *
    `;

    const event = await sql`
      SELECT e.*, d.name as department_name, d.color as department_color
      FROM events e JOIN departments d ON e.department_id = d.id
      WHERE e.id = ${result[0].id}
    `;

    return res.status(201).json(event[0]);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
