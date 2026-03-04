import Database from 'better-sqlite3';
import path from 'path';

import fs from 'fs';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'gantt.db');

// Ensure data directory exists
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    name_en TEXT,
    color TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    department_id INTEGER NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    progress REAL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (department_id) REFERENCES departments(id)
  );

  CREATE INDEX IF NOT EXISTS idx_events_department ON events(department_id);
  CREATE INDEX IF NOT EXISTS idx_events_dates ON events(start_date, end_date);
`);

// Seed departments if empty
const count = db.prepare('SELECT COUNT(*) as count FROM departments').get() as { count: number };
if (count.count === 0) {
  const insert = db.prepare('INSERT INTO departments (name, name_en, color, sort_order) VALUES (?, ?, ?, ?)');
  const seedDepartments = db.transaction(() => {
    insert.run('טכנולוגיה ודאטה', 'Technology & Data', '#2038f0', 1);
    insert.run('דוברות', 'Spokesperson', '#ff522e', 2);
    insert.run('שטח', 'Field', '#10b981', 3);
    insert.run('דיגיטל', 'Digital', '#8b5cf6', 4);
    insert.run('לפיד', 'Lapid', '#f59e0b', 5);
    insert.run('כנסת', 'Knesset', '#06b6d4', 6);
  });
  seedDepartments();

  // Seed some example events
  const insertEvent = db.prepare(
    'INSERT INTO events (title, description, department_id, start_date, end_date, progress) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const seedEvents = db.transaction(() => {
    insertEvent.run('פיתוח מערכת ניהול מתנדבים', 'מערכת לניהול ומעקב אחר מתנדבים', 1, '2026-03-01', '2026-03-20', 0.4);
    insertEvent.run('אנליזת נתוני סקרים', 'ניתוח מגמות בסקרים האחרונים', 1, '2026-03-10', '2026-03-15', 0.7);
    insertEvent.run('מסיבת עיתונאים - תקציב', 'מסיבת עיתונאים בנושא תקציב המדינה', 2, '2026-03-05', '2026-03-06', 1.0);
    insertEvent.run('הכנת תגובות למדיה', 'הכנת נקודות דיבור לדוברים', 2, '2026-03-12', '2026-03-18', 0.2);
    insertEvent.run('סיור שטח בנגב', 'ביקור בישובי הנגב', 3, '2026-03-08', '2026-03-10', 0.5);
    insertEvent.run('פעילות רחוב - תל אביב', 'חלוקת פלאיירים ופגישות עם תושבים', 3, '2026-03-15', '2026-03-17', 0);
    insertEvent.run('קמפיין ברשתות חברתיות', 'השקת קמפיין ממומן בפייסבוק ואינסטגרם', 4, '2026-03-01', '2026-03-31', 0.3);
    insertEvent.run('עדכון אתר המפלגה', 'רענון עיצוב ותכנים באתר', 4, '2026-03-10', '2026-03-25', 0.1);
    insertEvent.run('נאום ראש המפלגה', 'הכנת נאום לכנס השנתי', 5, '2026-03-18', '2026-03-22', 0);
    insertEvent.run('פגישת מנהיגות', 'פגישה עם ראשי ערים', 5, '2026-03-07', '2026-03-08', 0.9);
    insertEvent.run('הצעת חוק חינוך', 'הגשה ודיון בהצעת חוק חינוך חדשה', 6, '2026-03-03', '2026-03-14', 0.6);
    insertEvent.run('דיון בוועדת כספים', 'דיון בוועדת הכספים של הכנסת', 6, '2026-03-20', '2026-03-22', 0);
  });
  seedEvents();
}

export default db;
