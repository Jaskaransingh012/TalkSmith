'use client';

import React, { useRef, useEffect } from 'react';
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
  height = '400px',
  readOnly = false,
}: MonacoEditorProps) {
  const editorRef = useRef<any>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    
    // Configure Monaco for dark theme
    monaco.editor.defineTheme('battle-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A737D' },
        { token: 'keyword', foreground: 'C586C0' },
        { token: 'identifier', foreground: '9CDCFE' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
      ],
      colors: {
        'editor.background': '#09090B',
        'editor.lineHighlightBackground': '#18181B',
        'editorLineNumber.foreground': '#52525B',
        'editorLineNumber.activeForeground': '#6366F1',
      },
    });
    
    monaco.editor.setTheme('battle-dark');
  };

  return (
    <div className="rounded-xl overflow-hidden border border-zinc-700 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
      <Editor
        height={height}
        language={language}
        value={value}
        onChange={(val) => onChange(val || '')}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: 'JetBrains Mono, monospace',
          lineNumbers: 'on',
          roundedSelection: false,
          scrollBeyondLastLine: false,
          readOnly,
          automaticLayout: true,
          padding: { top: 16 },
          folding: true,
          renderLineHighlight: 'all',
          matchBrackets: 'always',
          tabSize: 4,
          insertSpaces: true,
        }}
        theme="battle-dark"
        loading={
          <div className="h-[400px] bg-zinc-900 flex items-center justify-center text-zinc-500 font-mono">
            Loading Combat Terminal...
          </div>
        }
      />
    </div>
  );
}