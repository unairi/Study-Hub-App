import React, { useState } from 'react';
import { db, flashcards } from './db';
import { type Flashcard } from './db';

export default function Flashcard({ cardId }: { cardId: number }) {
  const [showBack, setShowBack] = useState(false);
  const [ease, setEase] = useState<number>(2.5);

  // Load card from DB
  useEffect(() => {
    const row = db.prepare('SELECT * FROM flashcards WHERE id = ?').get(cardId);
    if (row) {
      // initial state
      setEase(row.ease);
    }
  }, [cardId]);

  const flip = () => setShowBack(prev => !prev);

  const answerWasGood = () => {
    // SM-2 logic: adjust interval and ease
    const row = db.prepare('SELECT * FROM flashcards WHERE id = ?').get(cardId) as Flashcard;
    let newInterval = row.interval;
    let newEase = row.ease;

    if (showBack) {
      // user recalled correctly
      newEase = Math.min(4.5, newEase + 0.1);
      if (newInterval >= 1) {
        newInterval = Math.round(newInterval * newEase / 2.5);
      } else {
        newInterval = 1;
      }
    } else {
      // user forgot
      newEase = Math.max(1.3, newEase - 0.2);
      newInterval = 0; // schedule again today
    }

    // Persist new values
    db.prepare('UPDATE flashcards SET interval = ?, ease = ?, dueAt = date("now", ?) WHERE id = ?')
      .run(newInterval, showBack ? `+${newInterval} days` : '0 days', cardId);
    // Actually we need to set dueAt correctly; placeholder:
    const offset = showBack ? `+${newInterval} days` : '0 days';
    db.prepare('UPDATE flashcards SET interval = ?, ease = ?, dueAt = date("now", ?) WHERE id = ?')
      .run(newInterval, offset, cardId);
  };

  const cardRow = db.prepare('SELECT * FROM flashcards WHERE id = ?').get(cardId) as Flashcard;
  const front = cardRow?.front ?? 'Front';
  const back = cardRow?.back ?? 'Back';

  return (
    <div style={{ border: '1px solid #aaa', padding: '12px', cursor: 'pointer', marginBottom: '8px' }}>
      <div style={{ display: showBack ? 'none' : 'block' }}>{front}</div>
      <div style={{ display: showBack ? 'block' : 'none' }}>{back}</div>
      <button onClick={flip} style={{ width: '100%', marginTop: '8px' }}>
        {showBack ? 'Show Front' : 'Show Back'}
      </button>
      <button onClick={() => answerWasGood()} style={{ marginTop: '4px', width: '100%' }}>
        I Remembered!
      </button>
    </div>
  );
}
