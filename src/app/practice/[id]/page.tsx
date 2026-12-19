'use client';

import { useEffect, Suspense } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { QuestionList } from '@/components/questions/QuestionList';
import { QuestionDetail } from '@/components/questions/QuestionDetail';
import { usePracticeStore } from '@/lib/store';
import { mergeSampleQuestions } from '@/data/questions';
import { Card, CardContent } from '@/components/ui/Card';

import { useParams } from 'next/navigation';

function PracticePageContent() {
  const { id } = useParams();
  const { questions, setQuestions, currentQuestion, setCurrentQuestion } = usePracticeStore();

  useEffect(() => {
    const updatedQuestions = mergeSampleQuestions(questions);
    if (updatedQuestions !== questions) {
      setQuestions(updatedQuestions);
    }
  }, [questions, setQuestions]);

  useEffect(() => {
    if (id && questions.length > 0) {
      setCurrentQuestion(questions.find((question) => question.id === id) ?? null);
    }
  }, [id, questions, setCurrentQuestion]);

  return (
    <MainLayout>
      <div className="min-h-[calc(100dvh-6rem)] flex flex-col">
        <div className="flex-1 min-h-0 flex overflow-hidden rounded-lg border border-border bg-card">
          {/* Question Detail - Full Workspace Panel */}
          <div className="flex-1 flex flex-col min-w-0">
            {currentQuestion ? (
              <QuestionDetail question={currentQuestion} />
            ) : (
              <div className="flex-1 flex items-center justify-center p-8">
                <Card className="max-w-2xl w-full">
                  <CardContent className="p-8 text-center">
                    <svg className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h2 className="text-2xl font-bold mb-2">Welcome to CodePractice</h2>
                    <p className="text-muted-foreground mb-6">
                      Select a question from the questions bank to start practicing React and JavaScript.
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default function PracticePage() {
  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center">Loading...</div>}>
      <PracticePageContent />
    </Suspense>
  );
}