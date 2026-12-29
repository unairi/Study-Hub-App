import { db, type DrizzleDB } from 'drizzle-orm/better-sqlite3';
import BetterSqlite3 from 'better-sqlite3';

// Create the SQLite client
const sqlite = new BetterSqlite3('studyhub.db', { verbose: console.log });
export const ddb = new DrizzleDB(sqlite);

// ----- Tables -----

// Notes table
export const notes = sqlite.table('notes', {
  id: sqlite.integer('id').primaryKey({ autoIncrement: true }),
  title: sqlite.text('title').notNull(),
  content: sqlite.text('content').notNull(),
  createdAt: sqlite.text('created_at').notNull.default('CURRENT_TIMESTAMP'),
  updatedAt: sqlite.text('updated_at').notNull.default('CURRENT_TIMESTAMP')
});

// Flashcards table
export const flashcards = sqlite.table('flashcards', {
  id: sqlite.integer('id').primaryKey({ autoIncrement: true }),
  front: sqlite.text('front').notNull(),
  back: sqlite.text('back').notNull(),
  tags: sqlite.text('tags').default(''), // comma‑separated
  deck: sqlite.text('deck').default('default'),
  dueAt: sqlite.text('due_at'), // ISO string for SM‑2
  interval: sqlite.integer('interval').default(1), // days
  ease: sqlite.integer('ease').default(2.5) // SM‑2 ease factor
};

// Study sessions table (scheduler)
export const studySessions = sqlite.table('study_sessions', {
  id: sqlite.integer('id').primaryKey({ autoIncrement: true }),
  userId: sqlite.text('user_id').notNull(), // could be UUID or username
  flashcardId: sqlite.integer('flashcard_id').references(() => flashcards.id),
  scheduledAt: sqlite.text('scheduled_at').notNull,
  completed: sqlite.integer('completed').default(0), // 0/1
  completedAt: sqlite.text('completed_at')
});

// -----------------------------------------------------------------
// Helper types for TypeScript consumers (outside drizzle auto‑gen)
// -----------------------------------------------------------------
export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;

export type Flashcard = typeof flashcards.$inferSelect;
export type NewFlashcard = typeof flashcards.$inferInsert;

export type StudySession = typeof studySessions.$inferSelect;
export type NewStudySession = typeof studySessions.$inferInsert;

// -----------------------------------------------------------------
// Export a ready‑to‑use drizzle instance
// -----------------------------------------------------------------
export { sqlite };
