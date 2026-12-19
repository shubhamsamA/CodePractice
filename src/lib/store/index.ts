import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Question, UserProgress, User, EditorState, PreviewState, ViewMode, QuestionFilters } from '@/lib/types';
import { QUESTION_ENTRY_FILE_ID } from '@/lib/utils/questionFiles';

interface PracticeStore {
  // Questions
  questions: Question[];
  filteredQuestions: Question[];
  currentQuestion: Question | null;
  filters: QuestionFilters;
  
  // Editor
  editorState: EditorState;
  
  // Preview
  previewState: PreviewState;
  
  // UI
  viewMode: ViewMode;
  sidebarOpen: boolean;
  panelSizes: number[];
  
  // User
  user: User | null;
  progress: Record<string, UserProgress>;
  
  // Actions
  setQuestions: (questions: Question[]) => void;
  addQuestion: (question: Question) => void;
  updateQuestion: (id: string, question: Partial<Question>) => void;
  deleteQuestion: (id: string) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setFilters: (filters: Partial<QuestionFilters>) => void;
  applyFilters: () => void;
  
  setEditorState: (state: Partial<EditorState>) => void;
  setEditorCode: (language: EditorState['language'], code: string) => void;
  setEditorFileCode: (
    questionId: string,
    language: EditorState['language'],
    fileId: string,
    code: string
  ) => void;
  
  setPreviewState: (state: Partial<PreviewState>) => void;
  addConsoleLog: (log: PreviewState['consoleLogs'][0]) => void;
  clearConsoleLogs: () => void;
  
  setViewMode: (mode: ViewMode) => void;
  toggleSidebar: () => void;
  setPanelSizes: (sizes: number[]) => void;
  
  setUser: (user: User | null) => void;
  updateProgress: (questionId: string, progress: Partial<UserProgress>) => void;
  markComplete: (questionId: string) => void;
  
  // Computed
  getProgress: (questionId: string) => UserProgress | undefined;
  getCompletedCount: () => number;
  getTotalQuestions: () => number;
}

const defaultEditorState: EditorState = {
  language: 'javascript',
  code: '',
  theme: 'vs-dark',
  fontSize: 14,
  tabSize: 2,
  wordWrap: 'on',
  minimap: false,
};

const defaultPreviewState: PreviewState = {
  html: '',
  css: '',
  javascript: '',
  react: '',
  errors: [],
  consoleLogs: [],
};

const defaultFilters: QuestionFilters = {};

export const usePracticeStore = create<PracticeStore>()(
  persist(
    (set, get) => ({
      // Questions
      questions: [],
      filteredQuestions: [],
      currentQuestion: null,
      filters: defaultFilters,
      
      // Editor
      editorState: defaultEditorState,
      
      // Preview
      previewState: defaultPreviewState,
      
      // UI
      viewMode: 'split',
      sidebarOpen: true,
      panelSizes: [45, 55],
      
      // User
      user: null,
      progress: {},
      
      // Actions
      setQuestions: (questions) => set((state) => {
        const removesLldFilter =
          state.filters.category?.includes('LLD') &&
          !questions.some((question) => question.category === 'LLD');
        const remainingCategories = state.filters.category?.filter((category) => category !== 'LLD');

        return {
          questions,
          filteredQuestions: questions,
          ...(removesLldFilter
            ? { filters: { ...state.filters, category: remainingCategories?.length ? remainingCategories : undefined } }
            : {}),
        };
      }),
      
      addQuestion: (question) => set((state) => ({
        questions: [...state.questions, question],
        filteredQuestions: [...state.filteredQuestions, question],
      })),
      
      updateQuestion: (id, question) => set((state) => ({
        questions: state.questions.map((q) => q.id === id ? { ...q, ...question } : q),
        filteredQuestions: state.filteredQuestions.map((q) => q.id === id ? { ...q, ...question } : q),
        currentQuestion: state.currentQuestion?.id === id ? { ...state.currentQuestion, ...question } : state.currentQuestion,
      })),
      
      deleteQuestion: (id) => set((state) => ({
        questions: state.questions.filter((q) => q.id !== id),
        filteredQuestions: state.filteredQuestions.filter((q) => q.id !== id),
        currentQuestion: state.currentQuestion?.id === id ? null : state.currentQuestion,
      })),
      
      setCurrentQuestion: (question) => set({ currentQuestion: question }),
      
      setFilters: (filters) => set((state) => ({
        filters: { ...state.filters, ...filters },
      })),
      
      applyFilters: () => set((state) => {
        let filtered = [...state.questions];
        
        if (state.filters.difficulty?.length) {
          filtered = filtered.filter((q) => state.filters.difficulty!.includes(q.difficulty));
        }
        
        if (state.filters.category?.length) {
          filtered = filtered.filter((q) => state.filters.category!.includes(q.category));
        }
        
        if (state.filters.search) {
          const search = state.filters.search.toLowerCase();
          filtered = filtered.filter((q) => 
            q.title.toLowerCase().includes(search) ||
            q.description.toLowerCase().includes(search) ||
            q.tags.some((t) => t.toLowerCase().includes(search))
          );
        }
        
        if (state.filters.status?.length && state.user) {
          filtered = filtered.filter((q) => {
            const progress = state.user!.progress[q.id];
            return progress && state.filters.status!.includes(progress.status);
          });
        }
        
        return { filteredQuestions: filtered };
      }),
      
      setEditorState: (state) => set((prev) => ({
        editorState: { ...prev.editorState, ...state },
      })),
      
      setEditorCode: (language, code) => set((state) => {
        const questionId = state.currentQuestion?.id;
        if (!questionId) {
          return {
            editorState: { ...state.editorState, language, code },
          };
        }

        const existingProgress = state.progress[questionId];
        const nextProgress: UserProgress = {
          ...existingProgress,
          questionId,
          status: existingProgress?.status ?? 'in-progress',
          code: { ...existingProgress?.code, [language]: code },
          completedAt: existingProgress?.completedAt,
          attempts: existingProgress?.attempts ?? 0,
          bestTime: existingProgress?.bestTime,
        };

        return {
          editorState: { ...state.editorState, language, code },
          progress: { ...state.progress, [questionId]: nextProgress },
          user: state.user ? {
            ...state.user,
            progress: { ...state.user.progress, [questionId]: nextProgress },
          } : null,
        };
      }),

      setEditorFileCode: (questionId, language, fileId, code) => set((state) => {
        const existingProgress = state.progress[questionId];
        const nextProgress: UserProgress = {
          ...existingProgress,
          questionId,
          status: existingProgress?.status ?? 'in-progress',
          code: fileId === QUESTION_ENTRY_FILE_ID
            ? { ...existingProgress?.code, [language]: code }
            : existingProgress?.code ?? {},
          fileCode: {
            ...existingProgress?.fileCode,
            [language]: {
              ...existingProgress?.fileCode?.[language],
              [fileId]: code,
            },
          },
          completedAt: existingProgress?.completedAt,
          attempts: existingProgress?.attempts ?? 0,
          bestTime: existingProgress?.bestTime,
          reviewedRequirements: existingProgress?.reviewedRequirements,
        };

        return {
          editorState: { ...state.editorState, language, code },
          progress: { ...state.progress, [questionId]: nextProgress },
          user: state.user ? {
            ...state.user,
            progress: { ...state.user.progress, [questionId]: nextProgress },
          } : null,
        };
      }),
      
      setPreviewState: (state) => set((prev) => ({
        previewState: { ...prev.previewState, ...state },
      })),
      
      addConsoleLog: (log) => set((state) => ({
        previewState: {
          ...state.previewState,
          consoleLogs: [...state.previewState.consoleLogs, log],
        },
      })),
      
      clearConsoleLogs: () => set((state) => ({
        previewState: {
          ...state.previewState,
          consoleLogs: [],
        },
      })),
      
      setViewMode: (mode) => set({ viewMode: mode }),
      
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      
      setPanelSizes: (sizes) => set({ panelSizes: sizes }),
      
      setUser: (user) => set({ user }),
      
      updateProgress: (questionId, progress) => set((state) => ({
        progress: {
          ...state.progress,
          [questionId]: {
            ...state.progress[questionId],
            ...progress,
            questionId,
          },
        },
        user: state.user ? {
          ...state.user,
          progress: {
            ...state.user.progress,
            [questionId]: {
              ...state.user.progress[questionId],
              ...progress,
              questionId,
            },
          },
        } : null,
      })),
      
      markComplete: (questionId) => set((state) => {
        const existingProgress = state.progress[questionId];
        const newProgress: UserProgress = {
          ...existingProgress,
          questionId,
          status: 'completed',
          code: existingProgress?.code || {},
          completedAt: new Date().toISOString(),
          attempts: (existingProgress?.attempts || 0) + 1,
        };
        
        return {
          progress: {
            ...state.progress,
            [questionId]: newProgress,
          },
          user: state.user ? {
            ...state.user,
            progress: {
              ...state.user.progress,
              [questionId]: newProgress,
            },
          } : null,
        };
      }),
      
      // Computed
      getProgress: (questionId) => get().progress[questionId],
      
      getCompletedCount: () => {
        const { progress } = get();
        return Object.values(progress).filter((p) => p.status === 'completed').length;
      },
      
      getTotalQuestions: () => get().questions.length,
    }),
    {
      name: 'practice-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        questions: state.questions.filter((q) => q.isCustom),
        progress: state.progress,
        user: state.user,
        editorState: state.editorState,
        viewMode: state.viewMode,
        panelSizes: state.panelSizes,
      }),
    }
  )
);