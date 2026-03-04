import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../_db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = await getDb();
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { title, description, department_id, start_date, end_date, progress } = req.body;

    if (!title || !department_id || !start_date || !end_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await sql`
      UPDATE events SET
        title = ${title},
        description = ${description || ''},
        department_id = ${department_id},
        start_date = ${start_date},
        end_date = ${end_date},
        progress = ${progress || 0},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = await sql`
      SELECT e.*, d.name as department_name, d.color as department_color
      FROM events e JOIN departments d ON e.department_id = d.id
      WHERE e.id = ${id}
    `;

    return res.json(event[0]);
  }

  if (req.method === 'PATCH') {
    const allowedFields = ['title', 'description', 'department_id', 'start_date', 'end_date', 'progress'];
    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates.push(`${field} = $${paramIndex}`);
        params.push(req.body[field]);
        paramIndex++;
      }
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updates.push('updated_at = NOW()');
    params.push(id);

    const query = `UPDATE events SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id`;
    const result = await sql(query, params);

    if (result.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const event = await sql`
      SELECT e.*, d.name as department_name, d.color as department_color
      FROM events e JOIN departments d ON e.department_id = d.id
      WHERE e.id = ${id}
    `;

    return res.json(event[0]);
  }

  if (req.method === 'DELETE') {
    const result = await sql`DELETE FROM events WHERE id = ${id} RETURNING id`;

    if (result.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    return res.status(204).send(null);
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
