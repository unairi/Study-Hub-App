import React, { useEffect, useState } from 'react';
import { db, flashcards } from './db';
import { type Flashcard } from './db';

export default function StudyDeck() {
  const [cards, setCards] = useState<Flashcard[]>([]);

  useEffect(() => {
    // Load cards that are due today or overdue
    const today = new Date().toISOString().split('T')[0];
    const rows = db.prepare(
      `SELECT * FROM flashcards WHERE dueAt <= date('${today}') OR dueAt IS NULL ORDER BY dueAt ASC`
    ).all() as Flashcard[];
    setCards(rows);
  }, []);

  const onAnswer = (cardId: number, remembered: boolean) => {
    // Trigger SM-2 update (simple version)
    const row = db.prepare('SELECT * FROM flashcards WHERE id = ?').get(cardId) as Flashcard;
    let newInterval = row.interval;
    let newEase = row.ease;

    if (remembered) {
      newEase = Math.min(4.5, newEase + 0.1);
      newInterval = Math.round(newInterval * newEase / 2.5);
    } else {
      newEase = Math.max(1.3, newEase - 0.2);
      newInterval = 0;
    }
    const offset = newInterval > 0 ? `+${newInterval} days` : '0 days';
    db.prepare('UPDATE flashcards SET interval = ?, ease = ?, dueAt = date("now", ?) WHERE id = ?')
      .run(newInterval, newEase, offset, cardId);
    // Refresh list
    setCards(prev => prev.map(c => c.id === cardId ? { ...c, interval: newInterval, ease: newEase } : c));
  };

  if (cards.length === 0) {
    return <p>No cards due right now. Add new flashcards to start studying.</p>;
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: '8px', marginTop: '8px' }}>
      {cards.map((c) => (
        <div key={c.id} style={{ borderBottom: '1px solid #eee', padding: '8px', marginBottom: '4px' }}>
          <strong>Front:</strong> {c.front}<br />
          <small>Due: {c.dueAt ? new Date(c.dueAt).toLocaleDateString() : 'no due'} | Interval: {c.interval} days | Ease: {c.ease.toFixed(1)}</small>
          <br />
          <button onClick={() => onAnswer(c.id, true)} style={{ marginRight: '4px' }}>Good</button>
          <button onClick={() => onAnswer(c.id, false)}>Again</button>
        </div>
      ))}
    </div>
  );
}
