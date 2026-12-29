import { db, notes } from './db';
import { type Note } from './db';

export function useNote(noteId: string) {
  const [content, setContent] = useState<string>('');

  // On mount, load from SQLite (placeholder)
  useEffect(() => {
    const row = db.prepare('SELECT content FROM notes WHERE id = ?').get(noteId);
    if (row?.content) setContent(row.content);
  }, [noteId]);

  return { content, setContent };
}
