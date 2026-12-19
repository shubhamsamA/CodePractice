'use client';

import { usePracticeStore } from '@/lib/store';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import type { EditorState, Question } from '@/lib/types';
import { getQuestionFileCode } from '@/lib/utils/questionFiles';

export const LANGUAGES: Array<{ id: EditorState['language']; label: string; runnable: boolean }> = [
  { id: 'javascript', label: 'JavaScript', runnable: true },
  { id: 'typescript', label: 'TypeScript', runnable: true },
  { id: 'python', label: 'Python', runnable: true },
  { id: 'cpp', label: 'C++', runnable: true },
  { id: 'java', label: 'Java', runnable: false },
  { id: 'go', label: 'Go', runnable: false },
  { id: 'rust', label: 'Rust', runnable: false },
  { id: 'react', label: 'React', runnable: true },
  { id: 'html', label: 'HTML', runnable: true },
  { id: 'css', label: 'CSS', runnable: true },
];

interface LanguageTabsProps {
  question: Question;
  activeFileId?: string;
}

export function LanguageTabs({ question, activeFileId }: LanguageTabsProps) {
  const { editorState, setEditorState, setEditorCode, setEditorFileCode } = usePracticeStore();
  const availableLanguages = LANGUAGES.filter(({ id }) => Boolean(question.starterCode[id]?.trim()));
  const visibleLanguages = availableLanguages.length > 0
    ? availableLanguages
    : LANGUAGES.filter(({ id }) => id === editorState.language);

  return (
    <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-border bg-muted p-1">
      {visibleLanguages.map(({ id, label, runnable }) => (
        <Button
          key={id}
          variant={editorState.language === id ? 'primary' : 'ghost'}
          size="sm"
          className={cn('h-8 shrink-0 whitespace-nowrap px-2 text-xs sm:px-3 sm:text-sm', editorState.language === id && 'shadow-sm')}
          title={`${label} — ${runnable ? 'runnable in browser' : 'editor only'}`}
          onClick={() => {
            const progress = usePracticeStore.getState().progress[question.id];
            const activeFile = question.codeFiles?.find((file) => file.id === activeFileId);
            const code = activeFile
              ? getQuestionFileCode(question, activeFile, id, progress)
              : progress?.code?.[id] ?? question.starterCode[id] ?? '';

            if (activeFile) {
              setEditorFileCode(question.id, id, activeFile.id, code);
            } else {
              setEditorCode(id, code);
            }
            setEditorState({ language: id });

            if (question) {
              usePracticeStore.getState().setPreviewState({
                html: question.starterCode.html || '',
                css: question.starterCode.css || '',
                javascript: question.starterCode.javascript || '',
                react: question.starterCode.react || '',
              });
            }
          }}
        >
          <span>{label}</span>
          <span className="sr-only">{runnable ? 'runnable' : 'editor only'}</span>
        </Button>
      ))}
    </div>
  );
}