'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { usePracticeStore } from '@/lib/store';
import { CodeEditor } from '@/components/editor/CodeEditor';
import { LANGUAGES, LanguageTabs } from '@/components/editor/LanguageTabs';
import { Preview } from '@/components/preview/Preview';
import { LldPreview } from '@/components/questions/LldPreview';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { cn } from '@/lib/utils/cn';
import type { LldReviewResponse, Question } from '@/lib/types';
import {
  bundleQuestionSourceFiles,
  formatQuestionSourceFiles,
  getQuestionFileCode,
  getQuestionFileName,
  getQuestionFileStarterCode,
  getQuestionSourceFiles,
  QUESTION_ENTRY_FILE_ID,
} from '@/lib/utils/questionFiles';
import { 
  Zap, 
  CheckCircle2, 
  XCircle, 
  Clock,
  Lightbulb,
  Play,
  RotateCcw,
  Copy,
  Check,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Code,
  Loader2,
} from 'lucide-react';
import { runLldTests, type LldRunnerProgress, type LldTestResult } from '@/lib/utils/lldTestRunner';

const difficultyConfig = {
  easy: { label: 'Easy', icon: Zap },
  medium: { label: 'Medium', icon: Zap },
  hard: { label: 'Hard', icon: Zap },
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isLldReviewResponse(value: unknown): value is LldReviewResponse {
  if (
    !isRecord(value) ||
    !['needs_work', 'ready_for_human_review'].includes(String(value.verdict)) ||
    typeof value.summary !== 'string' ||
    !Array.isArray(value.strengths) ||
    !value.strengths.every((item) => typeof item === 'string') ||
    !Array.isArray(value.findings) ||
    !Array.isArray(value.nextSteps) ||
    !value.nextSteps.every((item) => typeof item === 'string')
  ) {
    return false;
  }

  return value.findings.every((finding) =>
    isRecord(finding) &&
    ['high', 'medium', 'low'].includes(String(finding.severity)) &&
    typeof finding.title === 'string' &&
    typeof finding.requirement === 'string' &&
    typeof finding.explanation === 'string' &&
    typeof finding.suggestion === 'string'
  );
}

function containsLldStarterStub(code: string) {
  return [
    /throw new Error\(\s*['"]Implement the scenario contract['"]\s*\)/,
    /raise NotImplementedError\(\s*['"]Implement the scenario contract['"]\s*\)/,
    /return\s+['"]Implement the scenario contract['"]\s*;/,
  ].some((pattern) => pattern.test(code));
}

interface QuestionDetailProps {
  question: Question | null;
}

interface AiReviewRun {
  requestId: number;
  questionId: string;
  code: string;
  isLoading: boolean;
  response: LldReviewResponse | null;
  error: string | null;
}

export function QuestionDetail({ question }: QuestionDetailProps) {
  const router = useRouter();
  const { 
    editorState, 
    setEditorState,
    setEditorCode, 
    setEditorFileCode,
    setPreviewState, 
    progress,
    updateProgress,
    markComplete,
    viewMode,
    setViewMode,
    setPanelSizes,
    panelSizes,
  } = usePracticeStore();
  
  const [activeTab, setActiveTab] = useState<'description' | 'starter' | 'hints' | 'tests'>('description');
  const handleTabChange = (value: string) => {
    setActiveTab(value as 'description' | 'starter' | 'hints' | 'tests');
  };
  const [showSolution, setShowSolution] = useState(false);
  const [activeFileId, setActiveFileId] = useState(QUESTION_ENTRY_FILE_ID);
  const [copied, setCopied] = useState<string | null>(null);
  const [testRunOutput, setTestRunOutput] = useState<{
    questionId: string;
    results: LldTestResult[];
    error: string | null;
  }>({ questionId: '', results: [], error: null });
  const [runningQuestionId, setRunningQuestionId] = useState<string | null>(null);
  const [runnerProgress, setRunnerProgress] = useState<LldRunnerProgress>('loading');
  const [reviewCopyStatus, setReviewCopyStatus] = useState<string | null>(null);
  const [aiReviewRun, setAiReviewRun] = useState<AiReviewRun | null>(null);
  const aiReviewRequestId = useRef(0);
  const questionProgress = question ? progress[question.id] : null;
  const activeQuestionFile = question?.codeFiles?.find((file) => file.id === activeFileId)
    ?? question?.codeFiles?.[0];
  const sourceFiles = question
    ? getQuestionSourceFiles(
      question,
      editorState.language,
      questionProgress ?? undefined,
      activeQuestionFile?.id,
      editorState.code
    )
    : [];
  const projectReviewCode = question?.codeFiles?.length
    ? formatQuestionSourceFiles(sourceFiles)
    : editorState.code;
  const editorPanelSize = Math.max(40, Math.min(70, panelSizes[0]));

  // Load starter code when question changes
  useEffect(() => {
    if (question) {
      const availableLanguages = LANGUAGES.filter(({ id }) => Boolean(question.starterCode[id]?.trim()));
      const currentLanguage = usePracticeStore.getState().editorState.language;
      const language = availableLanguages.some(({ id }) => id === currentLanguage)
        ? currentLanguage
        : availableLanguages[0]?.id ?? currentLanguage;

      const currentProgress = usePracticeStore.getState().progress[question.id];
      const file = question.codeFiles?.find((entry) => entry.id === activeFileId)
        ?? question.codeFiles?.[0];
      if (file) {
        setEditorFileCode(
          question.id,
          language,
          file.id,
          getQuestionFileCode(question, file, language, currentProgress)
        );
      } else {
        const savedCode = currentProgress?.code?.[language];
        setEditorCode(language, savedCode ?? question.starterCode[language] ?? '');
      }
      if (language !== currentLanguage) {
        setEditorState({ language });
      }
      
      // Update preview state with question's code
      setPreviewState({
        html: question.starterCode.html || '',
        css: question.starterCode.css || '',
        javascript: question.starterCode.javascript || '',
        react: question.starterCode.react || '',
      });
      
      // Update progress to in-progress if not started
      const latestProgress = usePracticeStore.getState().progress[question.id];
      if (!latestProgress || latestProgress.status === 'not-started') {
        updateProgress(question.id, { status: 'in-progress' });
      }
    }
  }, [
    question,
    activeFileId,
    editorState.language,
    setEditorCode,
    setEditorFileCode,
    setEditorState,
    setPreviewState,
    updateProgress,
  ]);

  const handleSelectFile = (fileId: string) => {
    if (!question) return;
    const file = question.codeFiles?.find((entry) => entry.id === fileId);
    if (!file) return;
    const currentProgress = usePracticeStore.getState().progress[question.id];
    setActiveFileId(fileId);
    setEditorFileCode(
      question.id,
      editorState.language,
      fileId,
      getQuestionFileCode(question, file, editorState.language, currentProgress)
    );
  };

  const handleCodeChange = (code: string) => {
    if (!question) return;
    if (activeQuestionFile) {
      setEditorFileCode(question.id, editorState.language, activeQuestionFile.id, code);
    } else {
      setEditorCode(editorState.language, code);
    }
  };

  const handleRunTests = async () => {
    if (!question) return;

    const currentState = usePracticeStore.getState();
    const language = currentState.editorState.language;
    const currentActiveFile = question.codeFiles?.find((file) => file.id === activeFileId)
      ?? question.codeFiles?.[0];
    const currentSourceFiles = question.codeFiles?.length
      ? getQuestionSourceFiles(
        question,
        language,
        currentState.progress[question.id],
        currentActiveFile?.id,
        currentState.editorState.code
      )
      : [];
    const code = question.codeFiles?.length
      ? bundleQuestionSourceFiles(currentSourceFiles)
      : currentState.editorState.code;
    const testCases = question.testCases.filter(tc => !tc.isHidden);

    if (question.category === 'LLD' && containsLldStarterStub(code)) {
      const entryFile = question.codeFiles?.find((file) => file.id === QUESTION_ENTRY_FILE_ID);
      const entryFileName = entryFile
        ? getQuestionFileName(entryFile, language)
        : 'the editor';
      const message = `Implement solution(input) in ${entryFileName}; the starter entry point is still active.`;
      setTestRunOutput({ questionId: question.id, results: [], error: message });
      setPreviewState({ errors: [message] });
      return;
    }

    setRunningQuestionId(question.id);
    setRunnerProgress('loading');
    setTestRunOutput({ questionId: question.id, results: [], error: null });

    if (language === 'javascript' && question.category !== 'LLD') {
      try {
        const results = [];
        let passed = 0;
        
        for (const tc of testCases) {
          try {
            const fn = new Function('input', `${code}\nreturn solution(input);`);
            const actual = await fn(JSON.parse(tc.input));
            const testPassed = String(actual) === String(tc.expectedOutput);
            if (testPassed) passed++;
            results.push({ ...tc, actual: String(actual), passed: testPassed });
          } catch (e) {
            results.push({ ...tc, actual: `Error: ${e instanceof Error ? e.message : 'Error'}`, passed: false });
          }
        }
        
        const allPassed = testCases.length > 0 && passed === testCases.length;
        const nextResults = results.map((result, index) => ({
          id: testCases[index].id,
          description: testCases[index].description,
          expectedOutput: testCases[index].expectedOutput,
          actual: result.actual,
          passed: result.passed,
        }));
        setTestRunOutput({ questionId: question.id, results: nextResults, error: null });
        setPreviewState({
          errors: allPassed ? [] : [`${passed}/${testCases.length} tests passed`],
          consoleLogs: results.map((r, i) => ({
            type: r.passed ? 'log' : 'error',
            message: `${r.passed ? 'PASS' : 'FAIL'}: ${r.description || `Test ${i + 1}`} — expected ${r.expectedOutput}; received ${r.actual}`,
            timestamp: Date.now(),
          })),
        });
        
        if (allPassed) {
          markComplete(question.id);
        } else {
          updateProgress(question.id, { status: 'failed' });
        }
      } catch (e) {
        const message = `Test execution failed: ${e instanceof Error ? e.message : 'Error'}`;
        setTestRunOutput({ questionId: question.id, results: [], error: message });
        setPreviewState({ errors: [message] });
      }
      setRunningQuestionId((current) => current === question.id ? null : current);
      return;
    }

    if (!['javascript', 'typescript', 'python', 'cpp'].includes(language)) {
      const message = `${language} is available for editing only. Run tests with JavaScript, TypeScript, Python, or C++.`;
      setTestRunOutput({ questionId: question.id, results: [], error: message });
      setPreviewState({ errors: [message] });
      setRunningQuestionId((current) => current === question.id ? null : current);
      return;
    }

    try {
      setRunnerProgress('running');
      const results = await runLldTests(
        language,
        code,
        testCases,
        setRunnerProgress
      );
      setTestRunOutput({ questionId: question.id, results, error: null });
      const passed = results.filter((result) => result.passed).length;
      const allPassed = passed === results.length;
      setPreviewState({
        errors: allPassed ? [] : [`${passed}/${results.length} tests passed`],
        consoleLogs: results.map((result) => ({
          type: result.passed ? 'log' : 'error',
          message: `${result.passed ? 'PASS' : 'FAIL'}: ${result.description || result.id} — expected ${result.expectedOutput}; received ${result.actual}`,
          timestamp: Date.now(),
        })),
      });
      if (allPassed) {
        markComplete(question.id);
      } else {
        updateProgress(question.id, { status: 'failed' });
      }
    } catch (error) {
      const message = `Test execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`;
      setTestRunOutput({ questionId: question.id, results: [], error: message });
      setPreviewState({ errors: [message] });
      updateProgress(question.id, { status: 'failed' });
    } finally {
      setRunningQuestionId((current) => current === question.id ? null : current);
    }
  };

  const handleReset = () => {
    if (!question) return;
    if (question.codeFiles?.length) {
      for (const file of question.codeFiles) {
        setEditorFileCode(
          question.id,
          editorState.language,
          file.id,
          getQuestionFileStarterCode(question, file, editorState.language)
        );
      }
      if (activeQuestionFile) {
        setEditorFileCode(
          question.id,
          editorState.language,
          activeQuestionFile.id,
          getQuestionFileStarterCode(question, activeQuestionFile, editorState.language)
        );
      }
      return;
    }

    if (activeQuestionFile) {
      setEditorFileCode(
        question.id,
        editorState.language,
        activeQuestionFile.id,
        getQuestionFileStarterCode(question, activeQuestionFile, editorState.language)
      );
    } else {
      const starterCode = question.starterCode[editorState.language] || '';
      setEditorCode(editorState.language, starterCode);
    }
  };

  const handleCopySolution = () => {
    if (!question) return;
    const solution = question.solution[editorState.language] || '';
    navigator.clipboard.writeText(solution);
    setCopied(editorState.language);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(projectReviewCode);
    setCopied('current');
    setTimeout(() => setCopied(null), 2000);
  };

  const handleToggleReviewRequirement = (requirement: string) => {
    if (!question) return;
    const reviewedRequirements = questionProgress?.reviewedRequirements ?? [];
    updateProgress(question.id, {
      reviewedRequirements: reviewedRequirements.includes(requirement)
        ? reviewedRequirements.filter((item) => item !== requirement)
        : [...reviewedRequirements, requirement],
    });
  };

  const handleCopyReviewPacket = async () => {
    if (!question) return;

    const reviewedRequirements = questionProgress?.reviewedRequirements ?? [];
    const requirements = question.reviewChecklist ?? [];
    const testResults = testRunOutput.questionId === question.id ? testRunOutput.results : [];
    const tests = question.testCases.filter((test) => !test.isHidden).map((test, index) => {
      const result = testResults.find((item) => item.id === test.id);
      return [
        `Test ${index + 1}${test.description ? `: ${test.description}` : ''}`,
        `Input: ${test.input}`,
        `Expected: ${test.expectedOutput}`,
        result ? `Actual: ${result.actual} (${result.passed ? 'passed' : 'failed'})` : 'Actual: not run',
      ].join('\n');
    });
    const packet = [
      `# Human review packet: ${question.title}`,
      `Language: ${editorState.language}`,
      '',
      '## Problem',
      question.description,
      '',
      ...(question.problemStatement
        ? ['## Detailed statement', question.problemStatement, '']
        : []),
      '## Design model',
      question.designModel ?? 'Not specified',
      '',
      ...(question.assumptions?.length
        ? ['## Assumptions', ...question.assumptions.map((assumption) => `- ${assumption}`), '']
        : []),
      '## Requirements',
      ...requirements.map((requirement) =>
        `- [${reviewedRequirements.includes(requirement) ? 'x' : ' '}] ${requirement}`
      ),
      '',
      ...(question.followUpQuestions?.length
        ? ['## Interview follow-ups', ...question.followUpQuestions.map((followUp) => `- ${followUp}`), '']
        : []),
      '## Scenario tests',
      ...(tests.length ? tests : ['No visible scenario tests.']),
      '',
      `## Implementation (${editorState.language})`,
      ...(question.codeFiles?.length
        ? sourceFiles.flatMap(({ path, code }) => [
          `### ${path}`,
          `\`\`\`${editorState.language}`,
          code,
          '```',
          '',
        ])
        : [`\`\`\`${editorState.language}`, editorState.code, '```']),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(packet);
      setReviewCopyStatus('Review packet copied to clipboard.');
    } catch {
      setReviewCopyStatus('Could not access the clipboard. Check browser permissions and try again.');
    }
  };

  const handleAiReview = async () => {
    if (!question) return;

    const requestId = ++aiReviewRequestId.current;
    const submittedCode = projectReviewCode;
    setAiReviewRun({
      requestId,
      questionId: question.id,
      code: submittedCode,
      isLoading: true,
      response: null,
      error: null,
    });

    try {
      const testResults = testRunOutput.questionId === question.id
        ? testRunOutput.results.map((result) => ({
          id: result.id,
          description: result.description ?? '',
          expectedOutput: result.expectedOutput,
          actual: result.actual,
          passed: result.passed,
        }))
        : [];
      const response = await fetch('/api/lld-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: question.id,
          language: editorState.language,
          code: submittedCode,
          questionContext: {
            title: question.title,
            description: question.description,
            problemStatement: question.problemStatement ?? '',
            designModel: question.designModel ?? '',
            requirements: question.reviewChecklist ?? [],
            assumptions: question.assumptions ?? [],
            followUpQuestions: question.followUpQuestions ?? [],
            scenarioTests: question.testCases
              .filter((test) => !test.isHidden)
              .map(({ description, input, expectedOutput }) => ({
                description: description ?? '',
                input,
                expectedOutput,
              })),
          },
          testResults,
        }),
      });

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new Error('The review service returned an unreadable response.');
      }

      if (!response.ok) {
        const message = isRecord(payload) && typeof payload.error === 'string'
          ? payload.error
          : `AI review failed with status ${response.status}.`;
        throw new Error(message);
      }
      if (!isRecord(payload) || !isLldReviewResponse(payload.review)) {
        throw new Error('The review service returned feedback in an invalid format.');
      }

      const review = payload.review;
      setAiReviewRun((current) => current?.requestId === requestId
        ? { ...current, isLoading: false, response: review }
        : current);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'AI review failed unexpectedly.';
      setAiReviewRun((current) => current?.requestId === requestId
        ? { ...current, isLoading: false, error: message }
        : current);
    }
  };

  if (!question) {
    return (
      <div className="flex flex-col h-full items-center justify-center text-center text-muted-foreground p-8">
        <svg className="h-16 w-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h3 className="text-lg font-medium mb-2">Select a Question</h3>
        <p className="text-sm">Choose a question from the sidebar to start practicing</p>
      </div>
    );
  }

  const difficultyInfo = difficultyConfig[question.difficulty];
  const DifficultyIcon = difficultyInfo.icon;
  const isDesignQuestion = question.category === 'LLD';
  const canRunTests = ['javascript', 'typescript', 'python', 'cpp'].includes(editorState.language);
  const isRunningTests = runningQuestionId === question.id;
  const visibleTestResults = testRunOutput.questionId === question.id ? testRunOutput.results : [];
  const visibleRunnerError = testRunOutput.questionId === question.id ? testRunOutput.error : null;
  const currentAiReview = aiReviewRun?.questionId === question.id ? aiReviewRun : null;
  const aiReviewStale = Boolean(currentAiReview?.response && currentAiReview.code !== projectReviewCode);

  const getStatusIcon = () => {
    if (!questionProgress) return <Code className="h-4 w-4 text-muted-foreground" />;
    switch (questionProgress.status) {
      case 'completed': return <CheckCircle2 className="h-4 w-4 text-primary" />;
      case 'in-progress': return <Clock className="h-4 w-4 text-primary" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-500" />;
      default: return <Code className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Question Header */}
      <div className="relative border-b border-primary/40 bg-card px-5 py-5 sm:px-7">
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              <span>Practice</span>
              <ChevronRight className="h-3 w-3" />
              <span>{question.category}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{question.title}</h1>
              <Badge variant="outline" className="gap-1 rounded-full border-primary bg-primary px-2.5 text-primary-foreground">
                <DifficultyIcon className="h-3 w-3" />
                {difficultyInfo.label}
              </Badge>
              {question.isCustom && (
                <Badge variant="outline" className="text-xs gap-1">
                  <span className="h-3 w-3">+</span>
                  Custom
                </Badge>
              )}
              {questionProgress && (
                <Badge
                  variant="outline"
                  className={cn(
                    'gap-1 rounded-full border-primary/40 bg-primary/10 text-primary',
                    questionProgress.status === 'failed' && 'border-destructive/40 bg-destructive/10 text-destructive'
                  )}
                >
                  {getStatusIcon()}
                  {questionProgress.status.charAt(0).toUpperCase() + questionProgress.status.slice(1).replace('-', ' ')}
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {question.tags.map((tag) => (
                <Badge key={tag} variant="outline" className="rounded-full border-border bg-transparent text-xs font-normal text-muted-foreground">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
          
          <div className="flex shrink-0 items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleRunTests}
              disabled={isRunningTests || !canRunTests}
              className="gap-1.5 shadow-sm"
            >
              {isRunningTests ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {isRunningTests
                ? runnerProgress === 'loading' ? 'Loading runtime' : 'Running tests'
                : canRunTests ? 'Run Tests' : 'Editor only'}
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
              <RotateCcw className="h-4 w-4" />
              {question.codeFiles?.length ? 'Reset Project' : 'Reset'}
            </Button>
            {showSolution && (
              <Button variant="outline" size="sm" onClick={handleCopySolution} className="gap-1">
                {copied === editorState.language ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied === editorState.language ? 'Copied!' : 'Copy Solution'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="practice-workspace-panels flex-1 flex min-h-0 overflow-hidden">
        {/* Left Panel: Editor + Tabs */}
        <div className={`practice-workspace-editor flex min-w-0 flex-col min-h-0 transition-all ${viewMode === 'preview' ? 'hidden' : 'flex-1'}`}>
          {/* Tabs for Description/Starter/Hints/Tests */}
          <div className="border-b border-border bg-muted/30 flex-shrink-0">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-4 p-1 bg-transparent">
                <TabsTrigger value="description" className="py-2 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none">
                  Description
                </TabsTrigger>
                <TabsTrigger value="starter" className="py-2 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none">
                  Starter Code
                </TabsTrigger>
                <TabsTrigger value="hints" className="py-2 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none">
                  <Lightbulb className="h-3.5 w-3.5 mr-1" /> Hints
                </TabsTrigger>
                <TabsTrigger value="tests" className="py-2 text-sm data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-none">
                  Tests ({question.testCases.filter(t => !t.isHidden).length})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Tab Content (Collapsible / fixed height when active) */}
          <div className={cn(
            'max-h-36 overflow-y-auto border-b border-border bg-muted/10 p-3 sm:max-h-40 sm:p-4',
            (isDesignQuestion || question.apiResponses?.length) && 'max-h-64 sm:max-h-64'
          )}>
            {activeTab === 'description' && (
              <div className="prose max-w-none text-base leading-7">
                <p>{question.description}</p>
                {question.apiResponses && question.apiResponses.length > 0 && (
                  <section className="mt-3 space-y-3 not-prose">
                    <h2 className="text-sm font-semibold">API response examples</h2>
                    {question.apiResponses.map((example) => (
                      <article key={`${example.endpoint}-${example.status}`} className="space-y-2 rounded-md border border-border bg-card p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-xs font-semibold">{example.label}</h3>
                          <span className="rounded bg-muted px-2 py-1 font-mono text-xs">
                            HTTP {example.status}
                          </span>
                        </div>
                        <p className="break-all font-mono text-xs text-muted-foreground">{example.endpoint}</p>
                        <div>
                          <p className="mb-1 text-xs font-medium">Formatted JSON</p>
                          <pre className="max-h-48 overflow-auto rounded bg-muted p-2 text-xs leading-5">
                            <code>{JSON.stringify(example.body, null, 2)}</code>
                          </pre>
                        </div>
                        <details className="text-xs">
                          <summary className="cursor-pointer font-medium">Raw response body</summary>
                          <pre className="mt-2 max-h-32 overflow-auto rounded bg-muted p-2 leading-5">
                            <code>{JSON.stringify(example.body)}</code>
                          </pre>
                        </details>
                      </article>
                    ))}
                  </section>
                )}
                {isDesignQuestion && (
                  <>
                    {question.problemStatement && (
                      <section className="mt-3 space-y-1 border-t border-border pt-3">
                        <h2 className="text-xs font-semibold">Problem statement</h2>
                        <p className="whitespace-pre-line text-sm leading-6 text-muted-foreground">{question.problemStatement}</p>
                      </section>
                    )}
                    {question.assumptions && question.assumptions.length > 0 && (
                      <section className="mt-3 space-y-1">
                        <h2 className="text-xs font-semibold">Assumptions</h2>
                        <ul className="list-disc space-y-1 pl-4 text-sm leading-6 text-muted-foreground">
                          {question.assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}
                        </ul>
                      </section>
                    )}
                    <div className="mt-3 space-y-2 border-t border-border pt-3 text-xs">
                      <p className="text-muted-foreground">
                        Implement the domain model. Use <code>solution(input)</code> to return the expected result for each visible scenario in Tests.
                        JavaScript, TypeScript, Python, and C++ run in your browser; Java, Go, and Rust are editor-only.
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-muted-foreground">All visible scenarios must pass to mark this exercise complete.</span>
                        {question.sourceUrl && (
                          <a
                            href={question.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
                          >
                            Source problem (MIT)
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </>
                )}
                {question.starterCode.react && (
                  <div className="mt-2 p-2 bg-muted rounded-lg border border-border text-xs">
                    <p className="font-medium mb-1">React Question: Write your component in the React tab.</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'starter' && (
              <div className="space-y-3">
                {LANGUAGES.map(({ id: lang, label }) => {
                  const code = question.starterCode[lang];
                  if (!code) return null;
                  return (
                    <div key={lang} className="border border-border rounded-lg overflow-hidden">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-muted border-b border-border">
                        <span className="text-xs font-medium">{label}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs"
                          onClick={() => {
                            setEditorState({ language: lang });
                            setEditorCode(lang, code);
                          }}
                        >
                          <Copy className="h-3 w-3 mr-1" /> Load
                        </Button>
                      </div>
                      <pre className="p-2 overflow-x-auto text-xs"><code>{code}</code></pre>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'hints' && (
              <div className="space-y-2">
                {question.hints.length === 0 ? (
                  <p className="text-muted-foreground text-center py-2 text-xs">No hints available.</p>
                ) : (
                  question.hints.map((hint, index) => (
                    <div 
                      key={index} 
                      className="flex gap-2 p-2.5 bg-primary/10 border border-primary/30 rounded-lg text-xs"
                    >
                      <Lightbulb className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="font-medium">Hint {index + 1}:</span>
                        <p className="mt-0.5">{hint}</p>
                      </div>
                    </div>
                  ))
                )}
                {isDesignQuestion && question.followUpQuestions && question.followUpQuestions.length > 0 && (
                  <section className="space-y-2 border-t border-border pt-3">
                    <h2 className="text-xs font-semibold">Interview follow-ups</h2>
                    <ul className="space-y-2">
                      {question.followUpQuestions.map((followUp) => (
                        <li key={followUp} className="rounded-md border border-border bg-card p-2.5 text-xs">
                          {followUp}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}

            {activeTab === 'tests' && (
              isDesignQuestion ? (
                <div className="space-y-4 text-xs">
                  <div className="space-y-2">
                    {question.testCases.filter(tc => !tc.isHidden).map((tc, index) => (
                      <div key={tc.id} className="overflow-hidden rounded-lg border border-border bg-card">
                        <div className="border-b border-border bg-muted p-2 font-medium">
                          Test {index + 1}{tc.description ? `: ${tc.description}` : ''}
                        </div>
                        <div className="grid gap-2 p-2 sm:grid-cols-2">
                          <div><span className="font-medium">Input:</span> <code className="break-all">{tc.input}</code></div>
                          <div><span className="font-medium">Expected:</span> <code className="break-all">{tc.expectedOutput}</code></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h3 className="mb-2 font-semibold">Design review checklist</h3>
                    <ul className="space-y-2">
                      {(question.reviewChecklist ?? []).map((requirement, index) => (
                        <li key={requirement} className="flex gap-2 rounded-md border border-border bg-card p-2.5">
                          <span className="font-mono text-primary">{String(index + 1).padStart(2, '0')}</span>
                          <span>{requirement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  {question.testCases.filter(tc => !tc.isHidden).map((tc, index) => (
                    <div key={tc.id} className="border border-border rounded-lg overflow-hidden">
                      <div className="flex items-center justify-between p-2 bg-muted border-b border-border">
                        <span className="font-medium">Test {index + 1}</span>
                        {tc.description && (
                          <span className="text-muted-foreground">{tc.description}</span>
                        )}
                      </div>
                      <div className="p-2 space-y-1">
                        <div>
                          <span className="font-medium">Input:</span> <code>{tc.input}</code>
                        </div>
                        <div>
                          <span className="font-medium">Expected:</span> <code>{tc.expectedOutput}</code>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            )}
          </div>

          {/* Editor Section */}
          <div className="flex-1 flex flex-col min-h-0 border-t border-border bg-background">
            <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border bg-muted/50 flex-shrink-0 sm:px-4">
              <LanguageTabs question={question} activeFileId={activeQuestionFile?.id} />
              <div className="flex shrink-0 items-center gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={handleCopyCode}
                  title="Copy Code"
                >
                  {copied === 'current' ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                </Button>
                {showSolution && (
                  <Button variant="ghost" size="icon" onClick={() => setShowSolution(false)} title="Hide Solution">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                )}
                {!showSolution && question.solution[editorState.language] && (
                  <Button variant="ghost" size="icon" onClick={() => setShowSolution(true)} title="Show Solution">
                    <Lightbulb className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>

            {question.codeFiles && question.codeFiles.length > 1 && (
              <div className="space-y-1.5 border-b border-border bg-background px-3 py-2 sm:px-4">
                <div role="tablist" aria-label="Project files" className="flex max-w-full gap-1 overflow-x-auto">
                  {question.codeFiles.map((file) => (
                    <Button
                      key={file.id}
                      role="tab"
                      aria-selected={file.id === activeQuestionFile?.id}
                      variant={file.id === activeQuestionFile?.id ? 'secondary' : 'ghost'}
                      size="sm"
                      className="h-8 shrink-0 whitespace-nowrap px-2 font-mono text-xs"
                      title={file.purpose}
                      onClick={() => handleSelectFile(file.id)}
                    >
                      {file.id.split('/').at(-1)}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Tests call solution(input) from src/index and bundle files into one scope; avoid import/export statements.
                </p>
              </div>
            )}
            
            <div className="flex-1 min-h-[250px] w-full p-2">
              <div className="h-full w-full border border-border rounded-lg overflow-hidden">
                <CodeEditor
                  language={editorState.language}
                  theme={editorState.theme}
                  fontSize={editorState.fontSize}
                  tabSize={editorState.tabSize}
                  wordWrap={editorState.wordWrap}
                  minimap={editorState.minimap}
                  value={editorState.code}
                  onCodeChange={handleCodeChange}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Resizable Panel Divider */}
        {viewMode === 'split' && (
          <button
            className="practice-workspace-divider relative w-1 hover:w-2 bg-border hover:bg-primary transition-all cursor-col-resize hidden lg:flex items-center justify-center"
            onMouseDown={(e) => {
              e.preventDefault();
              const startX = e.clientX;
              const startLeft = editorPanelSize;
              
              const handleMouseMove = (moveEvent: MouseEvent) => {
                const delta = moveEvent.clientX - startX;
                const totalWidth = window.innerWidth - 300; // approximate
                const newLeft = Math.max(40, Math.min(70, startLeft + (delta / totalWidth) * 100));
                setPanelSizes([newLeft, 100 - newLeft]);
              };
              
              const handleMouseUp = () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
              };
              
              document.addEventListener('mousemove', handleMouseMove);
              document.addEventListener('mouseup', handleMouseUp);
            }}
            aria-label="Resize panels"
          >
            <div className="w-px h-8 bg-border hover:bg-primary transition-colors" />
          </button>
        )}

        {/* Right Panel: Preview */}
        {viewMode !== 'editor' && (
          <div className={`practice-workspace-preview flex flex-col min-h-0 transition-all ${
            viewMode === 'preview' ? 'flex-1' : 'w-[70%]'
          }`} style={{ width: viewMode === 'split' ? `${100 - editorPanelSize}%` : '100%' }}>
            {isDesignQuestion ? (
              <LldPreview
                question={question}
                testResults={visibleTestResults}
                runnerError={visibleRunnerError}
                reviewedRequirements={questionProgress?.reviewedRequirements ?? []}
                onToggleRequirement={handleToggleReviewRequirement}
                onCopyReviewPacket={handleCopyReviewPacket}
                copyStatus={reviewCopyStatus}
                aiReview={currentAiReview?.response ?? null}
                aiReviewStale={aiReviewStale}
                isReviewing={Boolean(currentAiReview?.isLoading)}
                aiReviewError={currentAiReview?.error ?? null}
                onRequestAiReview={handleAiReview}
              />
            ) : (
              <Preview autoRun={true} />
            )}
          </div>
        )}
      </div>

      {/* View Mode Controls */}
      <div className="flex min-h-[72px] items-center justify-center border-t border-white/10 bg-[#0a0a0a] px-4 py-3 sm:justify-between">
        <div role="group" aria-label="Workspace layout" className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-[#171717] p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_8px_24px_rgba(0,0,0,0.2)]">
          <button
            type="button"
            aria-label="Editor only"
            aria-pressed={viewMode === 'editor'}
            onClick={() => setViewMode('editor')}
            title="Editor Only"
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#171717] ${
              viewMode === 'editor'
                ? 'bg-yellow-400 text-black shadow-md shadow-yellow-400/20'
                : 'text-white/55 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Code className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Split view"
            aria-pressed={viewMode === 'split'}
            onClick={() => setViewMode('split')}
            title="Split View"
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#171717] ${
              viewMode === 'split'
                ? 'bg-yellow-400 text-black shadow-md shadow-yellow-400/20'
                : 'text-white/55 hover:bg-white/5 hover:text-white'
            }`}
          >
            <div className="grid h-4 w-4 grid-cols-2 overflow-hidden rounded-[3px] border border-current" aria-hidden="true">
              <span className="border-r border-current" />
              <span />
            </div>
          </button>
          <span className="mx-1 h-7 w-px bg-white/10" aria-hidden="true" />
          <button
            type="button"
            aria-label="Preview only"
            aria-pressed={viewMode === 'preview'}
            onClick={() => setViewMode('preview')}
            title="Preview Only"
            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#171717] ${
              viewMode === 'preview'
                ? 'bg-yellow-400 text-black shadow-md shadow-yellow-400/20'
                : 'text-white/55 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Maximize2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        
        <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
          {isDesignQuestion && (
            <span className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/70 px-2.5 py-1">
              <span className={`h-1.5 w-1.5 rounded-full ${['javascript', 'typescript', 'python', 'cpp'].includes(editorState.language) ? 'bg-emerald-400' : 'bg-muted-foreground'}`} />
              {['javascript', 'typescript', 'python', 'cpp'].includes(editorState.language) ? 'Runnable' : 'Editor only'}
            </span>
          )}
          <span>Ln {editorState.code.split('\n').length}</span>
          <span className="font-mono uppercase tracking-wide">{editorState.language}</span>
        </div>
      </div>
    </div>
  );
}