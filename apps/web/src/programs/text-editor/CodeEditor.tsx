import { LanguageDescription } from '@codemirror/language';
import { languages } from '@codemirror/language-data';
import { Compartment, EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { useEffect, useRef } from 'react';
import styles from './TextEditorApp.module.css';

const theme = EditorView.theme({
  '&': { height: '100%', backgroundColor: 'var(--view-bg)', color: 'var(--view-fg)' },
  '.cm-content': { fontFamily: "'DejaVu Sans Mono', monospace", caretColor: 'var(--accent-color)' },
  '.cm-gutters': { backgroundColor: 'var(--view-bg)', color: 'var(--dim-fg)', border: 'none' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--hover)' },
  '&.cm-focused': { outline: 'none' },
});

export interface CodeEditorProps {
  /** Identity of the document; switching it replaces the editor content. */
  docId: string;
  fileName: string;
  value: string;
  onChange: (text: string) => void;
  label: string;
}

/** CodeMirror 6 editor; language picked from the file name (loaded on demand). */
export function CodeEditor({ docId, fileName, value, onChange, label }: CodeEditorProps) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const language = useRef(new Compartment());
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!host.current) return;
    const editor = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          theme,
          language.current.of([]),
          // tabindex makes the editable content count as focusable for the scroll container (axe).
          EditorView.contentAttributes.of({ 'aria-label': label, tabindex: '0' }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) onChangeRef.current(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;
    const description = LanguageDescription.matchFilename(languages, fileName);
    if (description) {
      void description.load().then((support) => {
        editor.dispatch({ effects: language.current.reconfigure(support) });
      });
    }
    return () => {
      editor.destroy();
      view.current = null;
    };
    // The editor is rebuilt per document; later `value` changes are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId, fileName]);

  useEffect(() => {
    const editor = view.current;
    if (editor && editor.state.doc.toString() !== value) {
      editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
    }
  }, [value]);

  return <div ref={host} className={styles.editor} data-testid="code-editor" />;
}
