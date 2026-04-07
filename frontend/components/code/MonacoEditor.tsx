'use client';

import React, { useRef } from 'react';
import Editor, { OnMount } from '@monaco-editor/react';

interface MonacoEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: string;
  height?: string;
  readOnly?: boolean;
}

export default function MonacoEditor({
  value,
  onChange,
  language,
  height = '100%',
  readOnly = false,
}: MonacoEditorProps) {
  const editorRef = useRef<any>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    monaco.editor.defineTheme('battle-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '4b5563', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c084fc' },
        { token: 'identifier', foreground: '9cdcfe' },
        { token: 'string', foreground: '86efac' },
        { token: 'number', foreground: 'fbbf24' },
        { token: 'type', foreground: '67e8f9' },
        { token: 'delimiter', foreground: '71717a' },
      ],
      colors: {
        'editor.background': '#0a0a0b',
        'editor.foreground': '#d4d4d8',
        'editor.lineHighlightBackground': '#18181b',
        'editor.selectionBackground': '#312e8166',
        'editorLineNumber.foreground': '#3f3f46',
        'editorLineNumber.activeForeground': '#818cf8',
        'editorCursor.foreground': '#818cf8',
        'editorIndentGuide.background': '#27272a',
        'editorIndentGuide.activeBackground': '#3f3f46',
        'editor.inactiveSelectionBackground': '#27272a44',
        'editorGutter.background': '#0a0a0b',
        'scrollbar.shadow': '#00000000',
        'scrollbarSlider.background': '#27272a88',
        'scrollbarSlider.hoverBackground': '#3f3f46aa',
      },
    });

    monaco.editor.setTheme('battle-dark');
  };

  return (
    <Editor
      height={height}
      language={language}
      value={value}
      onChange={(val) => onChange(val ?? '')}
      onMount={handleEditorDidMount}
      theme="battle-dark"
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        fontLigatures: true,
        lineNumbers: 'on',
        roundedSelection: false,
        scrollBeyondLastLine: false,
        readOnly,
        automaticLayout: true,
        padding: { top: 16, bottom: 16 },
        folding: true,
        renderLineHighlight: 'all',
        matchBrackets: 'always',
        tabSize: 4,
        insertSpaces: true,
        wordWrap: 'off',
        lineDecorationsWidth: 8,
        lineNumbersMinChars: 3,
        overviewRulerBorder: false,
        hideCursorInOverviewRuler: true,
        scrollbar: {
          verticalScrollbarSize: 6,
          horizontalScrollbarSize: 6,
          useShadows: false,
        },
      }}
      loading={
        <div className="h-full w-full bg-[#0a0a0b] flex items-center justify-center">
          <div className="flex items-center gap-2 text-zinc-600 font-mono text-xs uppercase tracking-wider">
            <div className="w-3.5 h-3.5 border-2 border-zinc-800 border-t-indigo-500 rounded-full animate-spin" />
            Loading editor...
          </div>
        </div>
      }
    />
  );
}