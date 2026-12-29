import { db, flashcards, studySessions } from './db';
import type { Flashcard, StudySession } from './db';

export function useProgressStats() {
  // Total flashcards
  const totalCards = (db.prepare('SELECT COUNT(*) as cnt FROM flashcards').get() as { cnt: number }).cnt;

  // Completed sessions count
  const completedSessions = (db.prepare('SELECT COUNT(*) as cnt FROM study_sessions WHERE completed = 1').get() as { cnt: number }).cnt;

  // Streak calculation: count consecutive days with at least one completed session
  const allCompleted = db.prepare('SELECT completedAt FROM study_sessions WHERE completed = 1').all() as { completedAt: string }[];
  const dates = allCompleted.map(r => new Date(r.completedAt).toISOString().split('T')[0]).sort();
  let streak = 0;
  let currentStreak = 0;
  const today = new Date().toISOString().split('T')[0];
  let checkDate = today;
  // simple streak: go backwards from today while we have a session
  while (dates.includes(checkDate)) {
    currentStreak++;
    const d = new Date(checkDate);
    d.setDate(d.getDate() - 1);
    checkDate = d.toISOString().split('T')[0];
  }
  streak = currentStreak;

  // Completion percentage (based on cards that have been reviewed at least once – we can track via a simple column, but placeholder)
  const reviewedCards = totalCards; // placeholder
  const completionPct = totalCards ? (reviewedCards / totalCards) * 100 : 0;

  return { totalCards, completedSessions, streak, completionPct };
}
