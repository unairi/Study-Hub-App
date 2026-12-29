import React, { useState, useEffect } from 'react';
import { db, studySessions, flashcards } from './db';
import { type StudySession } from './db';

export default function Scheduler() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [newSessionDate, setNewSessionDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Load sessions on mount
  useEffect(() => {
    const rows = db.prepare('SELECT * FROM study_sessions ORDER BY scheduledAt ASC').all() as StudySession[];
    setSessions(rows);
  }, []);

  const addSession = () => {
    const id = db.lastRowId ? db.lastRowId : 1; // simplify
    const newId = Math.max(0, ...sessions.map(s => s.id), 0) + 1;
    const stmt = db.prepare('INSERT INTO study_sessions (id, userId, flashcardId, scheduledAt, completed) VALUES (?, ?, ?, ?, 0)');
    stmt.run(newId, 'current-user', null, newSessionDate);
    // refresh
    setSessions(prev => [...prev, { id: newId, userId: 'current-user', flashcardId: null, scheduledAt: newSessionDate, completed: 0 }]);
  };

  return (
    <div style={{ border: '1px solid #ccc', padding: '8px', marginTop: '8px' }}>
      <h4>Study Scheduler</h4>
      <div style={{ marginBottom: '8px' }}>
        <input
          type="date"
          value={newSessionDate}
          onChange={e => setNewSessionDate(e.target.value)}
          style={{ marginRight: '8px' }}
        />
        <button onClick={addSession} style={{ padding: '4px 8px' }}>Schedule Session</button>
      </div>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {sessions.map((s) => (
          <li key={s.id} style={{ marginTop: '4px', padding: '4px', borderBottom: '1px solid #eee' }}>
            <strong>{s.scheduledAt}</strong> {s.flashcardId ? `Flashcard ${s.flashcardId}` : 'General study'} — {s.completed ? 'Completed' : 'Pending'}
            <button style={{ float: 'right', marginLeft: '8px' }} onClick={() => {/* TODO: mark complete */}}>Done</button>
          </li>
        ))}
        {sessions.length === 0 && <li>No scheduled sessions yet.</li>}
      </ul>
    </div>
  );
}
