export interface TestCase {
  id: string;
  input: string;
  expectedOutput: string;
  description?: string;
  isHidden?: boolean;
}

export interface ApiResponseExample {
  label: string;
  endpoint: string;
  status: number;
  body: Record<string, unknown>;
}

export interface QuestionCodeFile {
  id: string;
  purpose: string;
}

export interface Question {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  tags: string[];
  starterCode: {
    javascript?: string;
    typescript?: string;
    python?: string;
    cpp?: string;
    java?: string;
    go?: string;
    rust?: string;
    react?: string;
    css?: string;
    html?: string;
  };
  solution: {
    javascript?: string;
    typescript?: string;
    python?: string;
    cpp?: string;
    java?: string;
    go?: string;
    rust?: string;
    react?: string;
    css?: string;
    html?: string;
  };
  testCases: TestCase[];
  hints: string[];
  apiResponses?: ApiResponseExample[];
  problemStatement?: string;
  designModel?: string;
  reviewChecklist?: string[];
  assumptions?: string[];
  followUpQuestions?: string[];
  codeFiles?: QuestionCodeFile[];
  sourceUrl?: string;
  createdAt: string;
  updatedAt: string;
  isCustom?: boolean;
  authorId?: string;
}

export interface UserProgress {
  questionId: string;
  status: 'not-started' | 'in-progress' | 'completed' | 'failed';
  code: {
    javascript?: string;
    typescript?: string;
    python?: string;
    cpp?: string;
    java?: string;
    go?: string;
    rust?: string;
    react?: string;
    css?: string;
    html?: string;
  };
  fileCode?: Partial<Record<EditorState['language'], Record<string, string>>>;
  completedAt?: string;
  attempts: number;
  bestTime?: number;
  reviewedRequirements?: string[];
}

export interface LldReviewFinding {
  severity: 'high' | 'medium' | 'low';
  title: string;
  requirement: string;
  explanation: string;
  suggestion: string;
}

export interface LldReviewResponse {
  verdict: 'needs_work' | 'ready_for_human_review';
  summary: string;
  strengths: string[];
  findings: LldReviewFinding[];
  nextSteps: string[];
}

export interface User {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
  progress: Record<string, UserProgress>;
  createdQuestions: string[];
  createdAt: string;
}

export interface EditorState {
  language: 'javascript' | 'typescript' | 'python' | 'cpp' | 'java' | 'go' | 'rust' | 'react' | 'html' | 'css';
  code: string;
  theme: 'vs-dark' | 'vs-light' | 'hc-black';
  fontSize: number;
  tabSize: number;
  wordWrap: 'on' | 'off' | 'bounded';
  minimap: boolean;
}

export interface PreviewState {
  html: string;
  css: string;
  javascript: string;
  react: string;
  errors: string[];
  consoleLogs: ConsoleLog[];
}

export interface ConsoleLog {
  type: 'log' | 'error' | 'warn' | 'info';
  message: string;
  timestamp: number;
}

export type ViewMode = 'editor' | 'preview' | 'split' | 'fullscreen';

export interface QuestionFilters {
  difficulty?: Question['difficulty'][];
  category?: string[];
  search?: string;
  status?: UserProgress['status'][];
}