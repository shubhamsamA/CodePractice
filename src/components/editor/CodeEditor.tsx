'use client';

import { useEffect, useRef, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import { usePracticeStore } from '@/lib/store';
import type { EditorState } from '@/lib/types';

interface CodeEditorProps {
  language?: EditorState['language'];
  onCodeChange?: (code: string) => void;
  theme?: EditorState['theme'];
  readOnly?: boolean;
  height?: string;
  minimap?: boolean;
  fontSize?: number;
  tabSize?: number;
  wordWrap?: EditorState['wordWrap'];
  autoFocus?: boolean;
  defaultValue?: string;
  value?: string;
}

export function CodeEditor({
  language = 'javascript',
  onCodeChange,
  theme = 'vs-dark',
  readOnly = false,
  height = '100%',
  minimap = false,
  fontSize = 14,
  tabSize = 2,
  wordWrap = 'on',
  autoFocus = false,
  defaultValue = '',
  value,
}: CodeEditorProps) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const { editorState, setEditorCode } = usePracticeStore();
  const mountedRef = useRef(false);
  const onCodeChangeRef = useRef(onCodeChange);
  const isControlled = value !== undefined;
  const initialValueRef = useRef(isControlled ? value : (defaultValue || editorState.code));

  useEffect(() => {
    onCodeChangeRef.current = onCodeChange;
  }, [onCodeChange]);

  const handleEditorDidMount = useCallback((editor: monaco.editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
    
    if (autoFocus) {
      editor.focus();
    }

    // Set up formatting on paste
    editor.onDidPaste(() => {
      setTimeout(() => {
        editor.getAction('editor.action.formatDocument')?.run();
      }, 0);
    });

    // Sync with store or call onCodeChange
    editor.onDidChangeModelContent(() => {
      const code = editor.getValue();
      if (!isControlled) {
        setEditorCode(language, code);
      }
      if (isControlled && language === 'react') {
        usePracticeStore.getState().setPreviewState({ react: code });
      }
      if (isControlled && language === 'css') {
        usePracticeStore.getState().setPreviewState({ css: code });
      }
      if (isControlled && language === 'html') {
        usePracticeStore.getState().setPreviewState({ html: code });
      }
      if (isControlled && language === 'javascript') {
        usePracticeStore.getState().setPreviewState({ javascript: code });
      }
      onCodeChangeRef.current?.(code);
    });
  }, [language, setEditorCode, isControlled, autoFocus]);

  const handleEditorWillMount = useCallback((monacoInstance: typeof monaco) => {
    // Configure monaco
    if (monacoInstance.typescript) {
      monacoInstance.typescript.javascriptDefaults.setCompilerOptions({
        target: monacoInstance.typescript.ScriptTarget.ES2020,
        allowNonTsExtensions: true,
        moduleResolution: monacoInstance.typescript.ModuleResolutionKind.NodeJs,
        module: monacoInstance.typescript.ModuleKind.ESNext,
        noEmit: true,
        esModuleInterop: true,
        jsx: monacoInstance.typescript.JsxEmit.React,
        reactNamespace: 'React',
        allowJs: true,
        checkJs: true,
      });
    }

    // Add custom snippets
    monacoInstance.languages.registerCompletionItemProvider('javascript', {
      provideCompletionItems: (model: monaco.editor.ITextModel, position: monaco.Position) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };
        return {
          suggestions: [
            {
              label: 'cl',
              kind: monacoInstance.languages.CompletionItemKind.Snippet,
              insertText: 'console.log(${1});',
              insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'console.log',
              range: range,
            },
            {
              label: 'fn',
              kind: monacoInstance.languages.CompletionItemKind.Snippet,
              insertText: 'function ${1:name}(${2:params}) {\n\t${3:// body}\n}',
              insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Function declaration',
              range: range,
            },
            {
              label: 'afn',
              kind: monacoInstance.languages.CompletionItemKind.Snippet,
              insertText: 'const ${1:name} = (${2:params}) => {\n\t${3:// body}\n};',
              insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'Arrow function',
              range: range,
            },
            {
              label: 'comp',
              kind: monacoInstance.languages.CompletionItemKind.Snippet,
              insertText: "import { useState } from 'react';\n\nfunction ${1:ComponentName}() {\n  return (\n    <div>\n      ${2:// JSX}\n    </div>\n  );\n}\n\nexport default ${1:ComponentName};",
              insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              documentation: 'React component template',
              range: range,
            },
          ],
        };
      },
    });

    // Define custom theme
    monacoInstance.editor.defineTheme('custom-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1e1e1e',
        'editor.foreground': '#d4d4d4',
        'editor.lineHighlightBackground': '#2d2d2d',
        'editorLineNumber.foreground': '#858585',
        'editorCursor.foreground': '#aeafad',
        'editor.selectionBackground': '#264f78',
        'editor.inactiveSelectionBackground': '#3a3d41',
      },
    });
  }, []);

  // Update editor options when props change
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        theme,
        minimap: { enabled: minimap },
        fontSize,
        tabSize,
        wordWrap,
        readOnly,
      });
    }
  }, [theme, minimap, fontSize, tabSize, wordWrap, readOnly]);

  // Initialize with defaultValue or value
  useEffect(() => {
    if (!mountedRef.current && editorRef.current) {
      mountedRef.current = true;
      if (initialValueRef.current) {
        editorRef.current.setValue(initialValueRef.current);
      }
    }
  }, []);

  // Update value when controlled value changes
  useEffect(() => {
    if (isControlled && editorRef.current && value !== editorRef.current.getValue()) {
      editorRef.current.setValue(value);
    }
  }, [value, isControlled]);

  const getLanguageConfig = (lang: string) => {
    const configs: Record<string, { language: string; fileExtension: string }> = {
      javascript: { language: 'javascript', fileExtension: '.js' },
      typescript: { language: 'typescript', fileExtension: '.ts' },
      python: { language: 'python', fileExtension: '.py' },
      cpp: { language: 'cpp', fileExtension: '.cpp' },
      java: { language: 'java', fileExtension: '.java' },
      go: { language: 'go', fileExtension: '.go' },
      rust: { language: 'rust', fileExtension: '.rs' },
      react: { language: 'javascript', fileExtension: '.jsx' },
      html: { language: 'html', fileExtension: '.html' },
      css: { language: 'css', fileExtension: '.css' },
    };
    return configs[lang] || configs.javascript;
  };

  const config = getLanguageConfig(language);

  // Determine initial value
  const initialValue = isControlled ? value : (defaultValue || editorState.code);

  return (
    <div className="flex h-full w-full border border-border rounded-lg overflow-hidden bg-background">
      <Editor
        height={height}
        language={config.language}
        theme={theme}
        defaultValue={initialValue}
        onMount={handleEditorDidMount}
        beforeMount={handleEditorWillMount}
        options={{
          minimap: { enabled: minimap },
          fontSize,
          tabSize,
          wordWrap,
          readOnly,
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          bracketPairColorization: { enabled: true },
          guides: { bracketPairs: true },
          suggest: { snippetsPreventQuickSuggestions: false },
          quickSuggestions: { other: true, comments: false, strings: false },
          formatOnPaste: true,
          formatOnType: true,
        }}
      />
    </div>
  );
}