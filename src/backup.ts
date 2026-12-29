import * as fs from 'fs';
import * as path from 'path';
import { db, notes, flashcards, studySessions } from './db';
import type { Note, Flashcard, StudySession } from './db';

// Export all data as JSON blobs
export function exportData(): { notes: Note[], flashcards: Flashcard[], sessions: StudySession[] } {
  const allNotes = db.prepare('SELECT * FROM notes').all() as Note[];
  const allFlashcards = db.prepare('SELECT * FROM flashcards').all() as Flashcard[];
  const allSessions = db.prepare('SELECT * FROM study_sessions').all() as StudySession[];
  return { notes: allNotes, flashcards: allFlashcards, sessions: allSessions };
}

// Write to a file in the app's data directory (relative path for now)
export function saveExportFile(data: { notes: Note[]; flashcards: Flashcard[]; sessions: StudySession[] }, filename: string) {
  const json = JSON.stringify(data, null, 2);
  const dest = path.join(process.cwd(), filename);
  fs.writeFileSync(dest, json);
  return dest;
}

// Import data, replacing current DB contents (caution)
export function importData(filePath: string) {
  if (!fs.existsSync(filePath)) throw new Error('Export file not found');
  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw) as { notes: Note[]; flashcards: Flashcard[]; sessions: StudySession[] };

  // Clear tables
  db.prepare('DELETE FROM study_sessions').run();
  db.prepare('DELETE FROM flashcards').run();
  db.prepare('DELETE FROM notes').run();

  // Insert notes
  const noteStmt = db.prepare('INSERT INTO notes (id, title, content, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?)');
  data.notes.forEach((n: Note) => noteStmt.run(n.id, n.title, n.content, n.createdAt, n.updatedAt));

  // Insert flashcards
  const fcStmt = db.prepare('INSERT INTO flashcards (id, front, back, tags, deck, dueAt, interval, ease) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  data.flashcards.forEach((fc: Flashcard) => fcStmt.run(fc.id, fc.front, fc.back, fc.tags, fc.deck, fc.dueAt, fc.interval, fc.ease));

  // Insert sessions
  const sessStmt = db.prepare('INSERT INTO study_sessions (id, userId, flashcardId, scheduledAt, completed) VALUES (?, ?, ?, ?, ?)');
  data.sessions.forEach((s: StudySession) => sessStmt.run(s.id, s.userId, s.flashcardId, s.scheduledAt, s.completed));
}
