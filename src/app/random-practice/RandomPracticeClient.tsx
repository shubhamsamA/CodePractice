'use client';

import { useEffect, useState } from 'react';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { MainLayout } from '@/components/layout/MainLayout';
import { Preview } from '@/components/preview/Preview';
import { Button } from '@/components/ui/Button';
import { usePracticeStore } from '@/lib/store';
import type { PreviewState } from '@/lib/types';
import type {
  RandomPracticeChallenge,
  RandomPracticeCode,
  RandomPracticeMode,
  RandomPracticeTab,
} from '@/data/randomPracticeChallenges';
import { Code2, FilePlus2, Lightbulb, RotateCcw, Shuffle, Sparkles } from 'lucide-react';

interface RandomPracticeClientProps {
  reactChallenges: RandomPracticeChallenge[];
  webChallenges: RandomPracticeChallenge[];
}

function chooseRandomChallenge(
  mode: RandomPracticeMode | 'any',
  reactChallenges: RandomPracticeChallenge[],
  webChallenges: RandomPracticeChallenge[],
  exceptId?: string
) {
  const pool = mode === 'any'
    ? [...reactChallenges, ...webChallenges]
    : mode === 'react'
      ? reactChallenges
      : webChallenges;
  const alternatives = pool.filter((challenge) => challenge.id !== exceptId);
  const choices = alternatives.length > 0 ? alternatives : pool;

  return choices[Math.floor(Math.random() * choices.length)];
}

function getDefaultTab(mode: RandomPracticeMode): RandomPracticeTab {
  return mode === 'react' ? 'react' : 'html';
}

function getBlankDraftKey(mode: RandomPracticeMode) {
  return `blank-${mode}`;
}

function createBlankCode(): RandomPracticeCode {
  return { react: '', html: '', css: '', javascript: '' };
}

function createPreviewState(mode: RandomPracticeMode, code: RandomPracticeCode): PreviewState {
  return {
    html: mode === 'web' ? code.html : '',
    css: code.css,
    javascript: mode === 'web' ? code.javascript : '',
    react: mode === 'react' ? code.react : '',
    errors: [],
    consoleLogs: [],
  };
}

function getEditorLabel(tab: RandomPracticeTab) {
  switch (tab) {
    case 'react': return 'React';
    case 'html': return 'HTML';
    case 'css': return 'CSS';
    case 'javascript': return 'JavaScript';
  }
}

export function RandomPracticeClient({
  reactChallenges,
  webChallenges,
}: RandomPracticeClientProps) {
  const [challenge, setChallenge] = useState(
    () => reactChallenges[0] ?? webChallenges[0]
  );
  const [mode, setMode] = useState<RandomPracticeMode>(challenge.mode);
  const [isBlank, setIsBlank] = useState(false);
  const [activeTab, setActiveTab] = useState<RandomPracticeTab>(getDefaultTab(challenge.mode));
  const [code, setCode] = useState<RandomPracticeCode>(() => challenge.starterCode);
  const [savedDrafts, setSavedDrafts] = useState<Record<string, RandomPracticeCode>>({});
  const setPreviewState = usePracticeStore((state) => state.setPreviewState);

  useEffect(() => {
    setPreviewState(createPreviewState(mode, code));
  }, [challenge, code, mode, setPreviewState]);

  const activateChallenge = (nextChallenge: RandomPracticeChallenge) => {
    const currentDraftKey = isBlank ? getBlankDraftKey(mode) : challenge.id;
    setSavedDrafts((drafts) => ({ ...drafts, [currentDraftKey]: code }));
    setChallenge(nextChallenge);
    setIsBlank(false);
    setMode(nextChallenge.mode);
    setActiveTab(getDefaultTab(nextChallenge.mode));
    setCode(savedDrafts[nextChallenge.id] ?? nextChallenge.starterCode);
  };

  const handleRandomChallenge = () => {
    activateChallenge(chooseRandomChallenge(
      mode,
      reactChallenges,
      webChallenges,
      challenge.id
    ));
  };

  const handleSurpriseMe = () => {
    activateChallenge(chooseRandomChallenge(
      'any',
      reactChallenges,
      webChallenges,
      challenge.id
    ));
  };

  const handleSelectMode = (nextMode: RandomPracticeMode) => {
    if (isBlank) {
      if (nextMode === mode) return;

      setSavedDrafts((drafts) => ({
        ...drafts,
        [getBlankDraftKey(mode)]: code,
      }));
      setMode(nextMode);
      setActiveTab(getDefaultTab(nextMode));
      setCode(savedDrafts[getBlankDraftKey(nextMode)] ?? createBlankCode());
      return;
    }

    const nextChallenge = chooseRandomChallenge(
      nextMode,
      reactChallenges,
      webChallenges,
      nextMode === mode ? challenge.id : undefined
    );
    activateChallenge(nextChallenge);
  };

  const handleToggleBlank = () => {
    if (isBlank) {
      setSavedDrafts((drafts) => ({
        ...drafts,
        [getBlankDraftKey(mode)]: code,
      }));
      setIsBlank(false);
      setMode(challenge.mode);
      setActiveTab(getDefaultTab(challenge.mode));
      setCode(savedDrafts[challenge.id] ?? challenge.starterCode);
      return;
    }

    setSavedDrafts((drafts) => ({ ...drafts, [challenge.id]: code }));
    setIsBlank(true);
    setMode(challenge.mode);
    setActiveTab(getDefaultTab(challenge.mode));
    setCode(savedDrafts[getBlankDraftKey(challenge.mode)] ?? createBlankCode());
  };

  const handleCodeChange = (nextCode: string) => {
    setCode((current) => ({ ...current, [activeTab]: nextCode }));
  };

  const handleReset = () => {
    const resetCode = isBlank ? createBlankCode() : challenge.starterCode;
    const draftKey = isBlank ? getBlankDraftKey(mode) : challenge.id;
    setCode(resetCode);
    setSavedDrafts((drafts) => ({
      ...drafts,
      [draftKey]: resetCode,
    }));
  };

  const editorTabs: RandomPracticeTab[] = mode === 'react'
    ? ['react', 'css']
    : ['html', 'css', 'javascript'];

  return (
    <MainLayout>
      <div className="flex min-h-[calc(100dvh-8rem)] flex-col gap-4">
        <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Random Practice
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Build something new</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Practice a challenge or start from an empty React or HTML, CSS, and JavaScript workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleToggleBlank} className="gap-2">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              {isBlank ? 'Back to challenge' : 'Start from blank'}
            </Button>
            <Button variant="outline" onClick={handleRandomChallenge} className="gap-2">
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              Random challenge
            </Button>
            <Button onClick={handleSurpriseMe} className="gap-2">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Surprise me
            </Button>
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={mode === 'react' ? 'primary' : 'outline'}
            aria-pressed={mode === 'react'}
            onClick={() => handleSelectMode('react')}
            className="gap-2"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            React
          </Button>
          <Button
            variant={mode === 'web' ? 'primary' : 'outline'}
            aria-pressed={mode === 'web'}
            onClick={() => handleSelectMode('web')}
          >
            HTML / CSS / JavaScript
          </Button>
        </div>

        <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {isBlank
                  ? `${mode === 'react' ? 'React' : 'HTML / CSS / JavaScript'} blank workspace`
                  : mode === 'react' ? 'React challenge' : 'Frontend challenge'}
              </p>
              <h2 className="mt-1 text-xl font-semibold">
                {isBlank
                  ? mode === 'react' ? 'Start with an empty React editor' : 'Start with empty HTML, CSS, and JavaScript'
                  : challenge.title}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                {isBlank
                  ? 'Write your code from scratch. Your work stays in this workspace while you switch between languages.'
                  : challenge.description}
              </p>
              {!isBlank && challenge.guidance.length > 0 && (
                <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  {challenge.guidance.map((item) => (
                    <li key={item} className="flex gap-2 text-muted-foreground">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <Button variant="ghost" onClick={handleReset} className="shrink-0 gap-2">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {isBlank ? 'Clear workspace' : 'Reset challenge'}
            </Button>
          </div>
        </section>

        <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-2">
          <section className="flex min-h-[440px] min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
            <div role="tablist" aria-label="Code files" className="flex gap-1 overflow-x-auto border-b border-border bg-muted/40 p-2">
              {editorTabs.map((tab) => (
                <Button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  variant={activeTab === tab ? 'secondary' : 'ghost'}
                  size="sm"
                  className="shrink-0"
                  onClick={() => setActiveTab(tab)}
                >
                  {getEditorLabel(tab)}
                </Button>
              ))}
            </div>
            <div className="flex-1 min-h-[360px] p-2">
              <CodeEditor
                key={`${isBlank ? getBlankDraftKey(mode) : challenge.id}-${activeTab}`}
                language={activeTab}
                theme="vs-dark"
                fontSize={14}
                tabSize={2}
                wordWrap="on"
                minimap={false}
                value={code[activeTab]}
                onCodeChange={handleCodeChange}
              />
            </div>
          </section>

          <div className="min-h-[440px] xl:min-h-0">
            <Preview autoRun />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
