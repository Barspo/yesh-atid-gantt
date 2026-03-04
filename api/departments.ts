import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from './_db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sql = await getDb();
  const departments = await sql`SELECT * FROM departments ORDER BY sort_order`;
  return res.json(departments);
}
