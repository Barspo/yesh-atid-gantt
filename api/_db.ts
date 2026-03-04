import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL!);

let initialized = false;

export async function getDb() {
  if (!initialized) {
    await initDb();
    initialized = true;
  }
  return sql;
}

async function initDb() {
  await sql`
    CREATE TABLE IF NOT EXISTS departments (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      name_en TEXT,
      color TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      department_id INTEGER NOT NULL REFERENCES departments(id),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      progress REAL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_events_department ON events(department_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_events_dates ON events(start_date, end_date)`;

  // Seed departments if empty
  const result = await sql`SELECT COUNT(*) as count FROM departments`;
  if (Number(result[0].count) === 0) {
    await sql`INSERT INTO departments (name, name_en, color, sort_order) VALUES
      ('טכנולוגיה ודאטה', 'Technology & Data', '#2038f0', 1),
      ('דוברות', 'Spokesperson', '#ff522e', 2),
      ('שטח', 'Field', '#10b981', 3),
      ('דיגיטל', 'Digital', '#8b5cf6', 4),
      ('לפיד', 'Lapid', '#f59e0b', 5),
      ('כנסת', 'Knesset', '#06b6d4', 6)
    `;

    await sql`INSERT INTO events (title, description, department_id, start_date, end_date, progress) VALUES
      ('פיתוח מערכת ניהול מתנדבים', 'מערכת לניהול ומעקב אחר מתנדבים', 1, '2026-03-01', '2026-03-20', 0.4),
      ('אנליזת נתוני סקרים', 'ניתוח מגמות בסקרים האחרונים', 1, '2026-03-10', '2026-03-15', 0.7),
      ('מסיבת עיתונאים - תקציב', 'מסיבת עיתונאים בנושא תקציב המדינה', 2, '2026-03-05', '2026-03-06', 1.0),
      ('הכנת תגובות למדיה', 'הכנת נקודות דיבור לדוברים', 2, '2026-03-12', '2026-03-18', 0.2),
      ('סיור שטח בנגב', 'ביקור בישובי הנגב', 3, '2026-03-08', '2026-03-10', 0.5),
      ('פעילות רחוב - תל אביב', 'חלוקת פלאיירים ופגישות עם תושבים', 3, '2026-03-15', '2026-03-17', 0),
      ('קמפיין ברשתות חברתיות', 'השקת קמפיין ממומן בפייסבוק ואינסטגרם', 4, '2026-03-01', '2026-03-31', 0.3),
      ('עדכון אתר המפלגה', 'רענון עיצוב ותכנים באתר', 4, '2026-03-10', '2026-03-25', 0.1),
      ('נאום ראש המפלגה', 'הכנת נאום לכנס השנתי', 5, '2026-03-18', '2026-03-22', 0),
      ('פגישת מנהיגות', 'פגישה עם ראשי ערים', 5, '2026-03-07', '2026-03-08', 0.9),
      ('הצעת חוק חינוך', 'הגשה ודיון בהצעת חוק חינוך חדשה', 6, '2026-03-03', '2026-03-14', 0.6),
      ('דיון בוועדת כספים', 'דיון בוועדת הכספים של הכנסת', 6, '2026-03-20', '2026-03-22', 0)
    `;
  }
}

export { sql };
