import React, { useEffect } from 'react';
import { db, notes } from './db';
import { type Note } from './db';

export default function NotesList() {
  const [all, setAll] = useState<Note[]>( []);

  useEffect(() => {
    const rows = db.prepare('SELECT id, title, createdAt FROM notes ORDER BY createdAt DESC').all() as Note[];
    setAll(rows);
  }, []);

  return (
    <div style={{ border: '1px solid #ddd', padding: '8px', maxHeight: '400px', overflowY: 'auto' }}>
      <h4>Your Notes</h4>
      {all.map((n) => (
        <div
          key={n.id}
          style={{
            marginTop: '4px',
            padding: '4px',
            borderBottom: '1px solid #eee',
            cursor: 'pointer',
          }}
          onClick={() => alert(`View note ${n.id}`)}
        >
          <strong>{n.title}</strong> ({new Date(n.createdAt).toLocaleDateString()})
        </div>
      ))}
      {all.length === 0 && <p>No notes yet. Click “+” to create one.</p>}
    </div>
  );
}
