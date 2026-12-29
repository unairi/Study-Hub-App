import React, { useState } from 'react';
import { Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useNote } from './useNote';

export default function NoteEditor({ noteId }: { noteId: string }) {
  const { content, setContent } = useNote(noteId);
  const [editorProps] = useState(() => ({
    editor: {
      values: {
        html: content,
        text: content ? content.replace(/<[^>]*>/g, '') : '',
      },
      onUpdate: ({ html }) => {
        setContent(html);
      },
    },
    extensions: {},
  }));

  return (
    <div style={{ height: '400px', border: '1px solid #ccc', padding: '8px' }}>
      <Editor
        editor={editorProps.editor}
        content={<p>Start taking notes…</p>}
        onUpdate={({ html }) => {
          setContent(html);
        }}
        className="prose max-w-full"
      />
    </div>
  );
}
