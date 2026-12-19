'use client';

import { ClerkProvider, useAuth, useUser } from '@clerk/nextjs';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { mergeSampleQuestions } from '@/data/questions';
import { usePracticeStore } from '@/lib/store';
import type { Question, User as PracticeUser, UserProgress } from '@/lib/types';

interface AccountData {
  customQuestions: Question[];
  progress: Record<string, UserProgress>;
  isNew: boolean;
}

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function AuthProvider({ children }: { children: ReactNode }) {
  if (!clerkConfigured) return children;

  return (
    <ClerkProvider>
      <AccountDataSync>{children}</AccountDataSync>
    </ClerkProvider>
  );
}

function AccountDataSync({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const { user: clerkUser } = useUser();
  const lastUserId = useRef<string | null>(null);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [initialError, setInitialError] = useState<{ userId: string; message: string } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [clerkLoadTimedOut, setClerkLoadTimedOut] = useState(false);
  const [continueAsGuest, setContinueAsGuest] = useState(false);

  const displayName = [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(' ');
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  const avatar = clerkUser?.imageUrl;
  const createdAt = clerkUser?.createdAt?.toISOString();

  useEffect(() => {
    if (isLoaded) return;

    const timer = window.setTimeout(() => setClerkLoadTimedOut(true), 8_000);
    return () => window.clearTimeout(timer);
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;

    let cancelled = false;

    if (!isSignedIn || !userId) {
      if (lastUserId.current) clearAccountData();
      lastUserId.current = null;
      void Promise.resolve().then(() => {
        if (cancelled) return;
        setActiveUserId(null);
        setInitialError(null);
        setSaveError(null);
        setContinueAsGuest(false);
      });
      return () => {
        cancelled = true;
      };
    }

    if (lastUserId.current && lastUserId.current !== userId) {
      clearAccountData();
    }
    lastUserId.current = userId;

    const loadAccountData = async () => {
      try {
        const response = await fetch('/api/account', { cache: 'no-store' });
        if (!response.ok) {
          throw new Error(`Account data could not be loaded (HTTP ${response.status}).`);
        }

        const data = await response.json() as AccountData;
        if (
          !Array.isArray(data.customQuestions) ||
          typeof data.progress !== 'object' ||
          data.progress === null ||
          typeof data.isNew !== 'boolean'
        ) {
          throw new Error('The account data response is invalid.');
        }
        if (cancelled) return;

        const localState = usePracticeStore.getState();
        const hasLocalData = localState.questions.some((question) => question.isCustom) ||
          Object.keys(localState.progress).length > 0;
        const localDataIsUnclaimed = !localState.user ||
          localState.user.id === 'local-user' ||
          localState.user.id === userId;
        const canMigrateLocalData = localDataIsUnclaimed && (data.isNew || hasLocalData);
        const localQuestions = canMigrateLocalData
          ? localState.questions.filter((question) => question.isCustom)
          : [];
        const customQuestions = [
          ...data.customQuestions,
          ...localQuestions.filter((question) =>
            !data.customQuestions.some((savedQuestion) => savedQuestion.id === question.id)
          ),
        ].map((question) => ({ ...question, authorId: userId }));
        const progress = canMigrateLocalData
          ? { ...localState.progress, ...data.progress }
          : data.progress;
        const questions = mergeSampleQuestions(customQuestions);
        const accountUser: PracticeUser = {
          id: userId,
          name: displayName || email || 'CodePractice user',
          email,
          avatar,
          progress,
          createdQuestions: customQuestions.map((question) => question.id),
          createdAt: createdAt || new Date().toISOString(),
        };

        usePracticeStore.setState((state) => ({
          questions,
          filteredQuestions: questions,
          filters: {},
          currentQuestion: state.currentQuestion
            ? questions.find((question) => question.id === state.currentQuestion?.id) ?? null
            : null,
          progress,
          user: accountUser,
        }));

        const hasMigrateableData = localQuestions.length > 0 || Object.keys(localState.progress).length > 0;
        let migrationError: string | null = null;
        if (canMigrateLocalData && hasMigrateableData) {
          try {
            await saveAccountData(customQuestions, progress);
          } catch (error) {
            migrationError = getErrorMessage(error);
          }
        }

        if (!cancelled) {
          setInitialError(null);
          setSaveError(migrationError);
          setActiveUserId(userId);
          setContinueAsGuest(false);
        }
      } catch (error) {
        if (!cancelled) setInitialError({ userId, message: getErrorMessage(error) });
      }
    };

    void loadAccountData();

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, userId, displayName, email, avatar, createdAt, retryCount]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !userId || activeUserId !== userId) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let saving = false;
    let changedDuringSave = false;

    const saveLatestData = async () => {
      if (saving) {
        changedDuringSave = true;
        return;
      }

      saving = true;
      do {
        changedDuringSave = false;
        const state = usePracticeStore.getState();
        try {
          await saveAccountData(
            state.questions.filter((question) => question.isCustom),
            state.progress
          );
          setSaveError(null);
        } catch (error) {
          setSaveError(getErrorMessage(error));
          break;
        }
      } while (changedDuringSave);
      saving = false;
    };

    const unsubscribe = usePracticeStore.subscribe((state, previousState) => {
      if (state.questions === previousState.questions && state.progress === previousState.progress) {
        return;
      }
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void saveLatestData(), 700);
    });

    return () => {
      unsubscribe();
      if (timer) clearTimeout(timer);
    };
  }, [isLoaded, isSignedIn, userId, activeUserId]);

  const loadError = isSignedIn && userId && initialError?.userId === userId
    ? initialError.message
    : null;

  const shouldMaskChildren = !continueAsGuest && (
    !isLoaded ||
    (isSignedIn && userId !== activeUserId) ||
    (!isSignedIn && activeUserId !== null) ||
    Boolean(loadError)
  );

  return (
    <>
      <div
        aria-hidden={shouldMaskChildren}
        className={shouldMaskChildren ? 'invisible' : 'contents'}
      >
        {children}
      </div>
      {!isLoaded && continueAsGuest && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-[60] max-w-sm rounded-lg border border-border bg-card p-4 text-sm text-foreground shadow-lg"
        >
          Guest mode is active. Progress and custom questions stay in this browser until you sign in.
        </div>
      )}
      {!isLoaded && !continueAsGuest && clerkLoadTimedOut && (
        <main className="fixed inset-0 z-[60] flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
          <section className="max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-center">
            <h1 className="text-xl font-semibold">Sign-in is taking longer than expected</h1>
            <p className="text-sm text-muted-foreground">
              You can keep using CodePractice as a guest. Your guest data will stay in this browser.
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                onClick={() => {
                  clearAccountData();
                  setContinueAsGuest(true);
                }}
              >
                Continue as guest
              </button>
              <button
                type="button"
                className="rounded-md border border-border px-4 py-2 text-sm font-medium"
                onClick={() => window.location.reload()}
              >
                Retry sign-in
              </button>
            </div>
          </section>
        </main>
      )}
      {shouldMaskChildren && !clerkLoadTimedOut && !loadError && <AccountLoadingScreen />}
      {loadError && (
        <main className="fixed inset-0 z-[60] flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
          <section className="max-w-md space-y-4 rounded-xl border border-border bg-card p-6 text-center">
            <h1 className="text-xl font-semibold">Could not load your account</h1>
            <p className="text-sm text-muted-foreground">{loadError}</p>
            <button
              type="button"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </button>
          </section>
        </main>
      )}
      {saveError && (
        <div
          role="alert"
          className="fixed bottom-4 right-4 z-[60] max-w-sm rounded-lg border border-destructive/30 bg-card p-4 text-sm text-foreground shadow-lg"
        >
          <p className="font-medium">Cloud save failed</p>
          <p className="mt-1 text-muted-foreground">{saveError}</p>
        </div>
      )}
    </>
  );
}

async function saveAccountData(
  customQuestions: Question[],
  progress: Record<string, UserProgress>
) {
  const response = await fetch('/api/account', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customQuestions, progress }),
  });

  if (!response.ok) {
    throw new Error(`Cloud save failed (HTTP ${response.status}).`);
  }
}

function clearAccountData() {
  const state = usePracticeStore.getState();
  const questions = mergeSampleQuestions(state.questions.filter((question) => !question.isCustom));

  usePracticeStore.setState({
    questions,
    filteredQuestions: questions,
    filters: {},
    currentQuestion: state.currentQuestion?.isCustom ? null : state.currentQuestion,
    progress: {},
    user: null,
    editorState: { ...state.editorState, code: '' },
    previewState: {
      html: '',
      css: '',
      javascript: '',
      react: '',
      errors: [],
      consoleLogs: [],
    },
  });
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'An unexpected account sync error occurred.';
}

function AccountLoadingScreen() {
  return (
    <main className="fixed inset-0 z-[60] flex min-h-screen items-center justify-center bg-background text-foreground">
      <p className="text-sm text-muted-foreground">Loading your account data...</p>
    </main>
  );
}
