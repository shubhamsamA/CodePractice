'use client';

import { useEffect, useRef, useState } from 'react';
import { usePracticeStore } from '@/lib/store';
import { executeCode, createPreviewHTML } from '@/lib/utils/codeExecutor';
import type { ConsoleLog } from '@/lib/types';

interface PreviewProps {
  autoRun?: boolean;
  onRun?: () => void;
}

export function Preview({ autoRun = true, onRun }: PreviewProps) {
  const { previewState, editorState, setPreviewState, addConsoleLog, clearConsoleLogs } = usePracticeStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showConsole, setShowConsole] = useState(false);
  const mountedRef = useRef(false);

  const runCode = () => {
    setIsLoading(true);
    clearConsoleLogs();

    try {
      const nextPreview = createPreviewHTML(
        previewState.html,
        previewState.css,
        previewState.javascript,
        previewState.react
      );

      if (iframeRef.current) {
        iframeRef.current.srcdoc = nextPreview;
      }

      setPreviewState({ errors: [], consoleLogs: [] });
    } catch (error) {
      setPreviewState({
        errors: [error instanceof Error ? error.message : 'Preview failed'],
      });
    } finally {
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  useEffect(() => {
    if (autoRun && mountedRef.current) {
      const timeoutId = setTimeout(runCode, 500);
      return () => clearTimeout(timeoutId);
    }
    mountedRef.current = true;
  }, [previewState.html, previewState.css, previewState.javascript, previewState.react, autoRun]);

  const previewHTML = createPreviewHTML(
    previewState.html,
    previewState.css,
    previewState.javascript,
    previewState.react
  );

  useEffect(() => {
    if (iframeRef.current) {
      iframeRef.current.srcdoc = previewHTML;
    }
  }, [previewHTML]);

  return (
    <div className="flex flex-col h-full bg-background border border-border rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/50">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground">Preview</span>
          {isLoading && (
            <svg className="h-4 w-4 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowConsole(!showConsole)}
            className={`p-2 rounded transition-colors ${
              showConsole ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
            }`}
            title="Toggle Console"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
          </button>
          <button
            onClick={runCode}
            disabled={isLoading}
            className="p-2 rounded transition-colors text-muted-foreground hover:bg-muted disabled:opacity-50"
            title="Run Code"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Iframe Preview */}
      <div className="flex-1 relative overflow-auto bg-white">
        <iframe
          ref={iframeRef}
          className="w-full h-full border-0"
          title="Code Preview"
          sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock"
        />
      </div>

      {/* Errors Panel */}
      {previewState.errors.length > 0 && (
        <div className="border-t border-destructive/20 bg-destructive/5 p-3">
          <div className="flex items-center gap-2 text-sm font-medium text-destructive mb-2">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            Errors
          </div>
          <ul className="space-y-1 text-sm text-destructive">
            {previewState.errors.map((error, index) => (
              <li key={index} className="font-mono">{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Console Panel */}
      {showConsole && previewState.consoleLogs.length > 0 && (
        <div className="border-t border-border bg-muted/30 max-h-48 overflow-auto">
          <div className="flex items-center justify-between px-3 py-2 border-b border-border">
            <span className="text-sm font-medium text-foreground">Console</span>
            <button
              onClick={clearConsoleLogs}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          </div>
          <div className="p-3 space-y-1 font-mono text-xs">
            {previewState.consoleLogs.map((log, index) => (
              <div
                key={index}
                className={`
                  flex gap-2 px-2 py-1 rounded
                  ${log.type === 'error' ? 'text-red-400 bg-red-400/10' : ''}
                  ${log.type === 'warn' ? 'text-yellow-400 bg-yellow-400/10' : ''}
                  ${log.type === 'info' ? 'text-blue-400 bg-blue-400/10' : ''}
                  ${log.type === 'log' ? 'text-green-400 bg-green-400/10' : ''}
                `}
              >
                <span className="text-muted-foreground">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                <span className="font-medium capitalize">{log.type}</span>
                <span>{log.message}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty Console Message */}
      {showConsole && previewState.consoleLogs.length === 0 && (
        <div className="border-t border-border bg-muted/30 p-8 text-center text-muted-foreground">
          <svg className="mx-auto h-8 w-8 mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
          </svg>
          <p className="text-sm">Console is empty. Run code to see output.</p>
        </div>
      )}
    </div>
  );
}