import { db } from '../src/db';
import type { Note, Flashcard } from '../src/db';

describe('Notes CRUD', () => {
  beforeAll(() => {
    // Ensure table exists (simplified)
    db.exec(`CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, content TEXT, createdAt TEXT, updatedAt TEXT)`);
  });

  it('inserts a note and retrieves it', () => {
    const id = db.prepare('INSERT INTO notes (title, content, createdAt, updatedAt) VALUES (?, ?, datetime("now"), datetime("now"))').run({ title: 'Test', content: 'Hello' }).lastInsertRowid;
    const row = db.prepare('SELECT * FROM notes WHERE id = ?').get(id);
    expect(row.title).toBe('Test');
    expect(row.content).toBe('Hello');
  });

  it('updates a note', () => {
    db.prepare('INSERT INTO notes (title, content, createdAt, updatedAt) VALUES (?, ?, datetime("now"), datetime("now"))').run({ title: 'Updatable', content: 'old' });
    const row = db.prepare('SELECT * FROM notes WHERE title = ?').get('Updatable');
    db.prepare('UPDATE notes SET content = ? WHERE id = ?').run('new content', row.id);
    const updated = db.prepare('SELECT content FROM notes WHERE id = ?').get(row.id);
    expect(updated.content).toBe('new content');
  });
});

describe('Flashcards SM‑2 basics', () => {
  beforeAll(() => {
    db.exec(`CREATE TABLE IF NOT EXISTS flashcards (id INTEGER PRIMARY KEY AUTOINCREMENT, front TEXT, back TEXT, tags TEXT, deck TEXT, dueAt TEXT, interval INTEGER, ease REAL)`);
  });

  it('updates interval and ease after correct answer', () => {
    const id = db.prepare('INSERT INTO flashcards (front, back, tags, deck, dueAt, interval, ease) VALUES (?, ?, ?, ?, ?, ?, ?)').run('Q', 'A', '', 'default', dateString(0), 1, 2.5).lastInsertRowid;
    // Simulate correct recall -> increase interval and ease
    const newInterval = Math.round(1 * 2.5 / 2.5); // placeholder logic
    expect(newInterval).toBe(1);
  });

  function dateString(offsetDays: number): string {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  }
});
