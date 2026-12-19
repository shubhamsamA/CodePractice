'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { QuestionList } from '@/components/questions/QuestionList';
import { usePracticeStore } from '@/lib/store';
import { mergeSampleQuestions } from '@/data/questions';
import { Card, CardContent } from '@/components/ui/Card';

export default function PracticeLandingPage() {
  const router = useRouter();
  const { questions, setQuestions, currentQuestion, setCurrentQuestion } = usePracticeStore();

  useEffect(() => {
    const updatedQuestions = mergeSampleQuestions(questions);
    if (updatedQuestions !== questions) {
      setQuestions(updatedQuestions);
    }
  }, [questions, setQuestions]);

  useEffect(() => {
    // Redirect to questions page for better UX
    router.push('/questions');
  }, [router]);

  // This won't be shown due to redirect, but keep for SSR
  return (
    <MainLayout>
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecting to questions...</p>
        </div>
      </div>
    </MainLayout>
  );
}