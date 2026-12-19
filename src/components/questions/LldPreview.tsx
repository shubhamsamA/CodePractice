'use client';

import type { LldReviewResponse, Question } from '@/lib/types';
import type { LldTestResult } from '@/lib/utils/lldTestRunner';
import { Button } from '@/components/ui/Button';
import { AlertCircle, Check, ClipboardCopy, Loader2, Sparkles } from 'lucide-react';

interface LldPreviewProps {
  question: Question;
  testResults: LldTestResult[];
  runnerError: string | null;
  reviewedRequirements: string[];
  onToggleRequirement: (requirement: string) => void;
  onCopyReviewPacket: () => void;
  copyStatus: string | null;
  aiReview: LldReviewResponse | null;
  aiReviewStale: boolean;
  isReviewing: boolean;
  aiReviewError: string | null;
  onRequestAiReview: () => void;
}

export function LldPreview({
  question,
  testResults,
  runnerError,
  reviewedRequirements,
  onToggleRequirement,
  onCopyReviewPacket,
  copyStatus,
  aiReview,
  aiReviewStale,
  isReviewing,
  aiReviewError,
  onRequestAiReview,
}: LldPreviewProps) {
  const scenarios = question.testCases.filter((test) => !test.isHidden);
  const requirements = question.reviewChecklist ?? [];

  return (
    <div className="flex-1 space-y-4 overflow-y-auto bg-card p-4 sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">LLD design exercise</p>
        <h2 className="mt-1 text-lg font-semibold">Design reference</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          This reference is separate from your implementation. Run the tests to check your code against the scenario contract.
        </p>
      </div>

      {scenarios.length > 0 && (
        <section className="rounded-xl border border-border bg-background p-4">
          <h3 className="font-semibold">Scenario cases</h3>
          <div className="mt-3 space-y-3">
            {scenarios.map((scenario, index) => (
              <div key={scenario.id} className="rounded-lg border border-border p-3">
                <p className="text-sm font-medium">
                  Scenario {index + 1}{scenario.description ? `: ${scenario.description}` : ''}
                </p>
                <div className="mt-2 grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="mb-1 font-medium">Input</p>
                    <pre className="overflow-x-auto rounded-md bg-muted p-2">{scenario.input}</pre>
                  </div>
                  <div>
                    <p className="mb-1 font-medium">Expected result</p>
                    <pre className="overflow-x-auto rounded-md bg-muted p-2">{scenario.expectedOutput}</pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {question.assumptions && question.assumptions.length > 0 && (
        <section className="rounded-xl border border-border bg-background p-4">
          <h3 className="font-semibold">Assumptions</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            {question.assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}
          </ul>
        </section>
      )}

      {question.followUpQuestions && question.followUpQuestions.length > 0 && (
        <section className="rounded-xl border border-border bg-background p-4">
          <h3 className="font-semibold">Interview follow-ups</h3>
          <ul className="mt-2 space-y-2">
            {question.followUpQuestions.map((followUp) => (
              <li key={followUp} className="text-sm leading-5 text-muted-foreground">{followUp}</li>
            ))}
          </ul>
        </section>
      )}

      {testResults.length > 0 && (
        <section className="space-y-2" aria-live="polite">
          <h3 className="font-semibold">Latest run</h3>
          {testResults.map((result) => (
            <div key={result.id} className="rounded-lg border border-border bg-background p-3 text-sm">
              <p className={result.passed ? 'font-medium text-primary' : 'font-medium text-destructive'}>
                {result.passed ? 'Passed' : 'Failed'}{result.description ? `: ${result.description}` : ''}
              </p>
              <p className="mt-1 break-words text-xs text-muted-foreground">Expected: {result.expectedOutput}</p>
              <p className="break-words text-xs text-muted-foreground">Received: {result.actual}</p>
            </div>
          ))}
        </section>
      )}

      {runnerError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
          {runnerError}
        </p>
      )}

      <section className="rounded-xl border border-border bg-background p-4">
        <h3 className="font-semibold">Core model</h3>
        <p className="mt-1 text-sm text-muted-foreground">{question.designModel}</p>
        <p className="mt-2 text-sm leading-6">{question.description}</p>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-background p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">Human review</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Check each requirement after reviewing the implementation. Progress is saved with this question.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={onCopyReviewPacket} className="gap-1.5">
            <ClipboardCopy className="h-3.5 w-3.5" />
            Copy review packet
          </Button>
        </div>

        {requirements.length > 0 ? (
          <ul className="space-y-2">
            {requirements.map((requirement) => (
              <li key={requirement}>
                <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-border p-2.5 text-sm hover:bg-muted/50">
                  <input
                    type="checkbox"
                    className="mt-0.5 h-4 w-4 accent-primary"
                    checked={reviewedRequirements.includes(requirement)}
                    onChange={() => onToggleRequirement(requirement)}
                  />
                  <span>{requirement}</span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No review requirements are available for this question.</p>
        )}
        {copyStatus && <p className="text-xs text-muted-foreground" aria-live="polite">{copyStatus}</p>}
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-background p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">AI review</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Advisory feedback only. Your code, question context, and available test output are sent to Google Gemini.
            </p>
          </div>
          <Button size="sm" variant="primary" onClick={onRequestAiReview} disabled={isReviewing} className="gap-1.5">
            {isReviewing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            {isReviewing ? 'Reviewing' : aiReviewStale ? 'Review updated code' : 'Review with AI'}
          </Button>
        </div>

        {aiReviewError && (
          <p className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {aiReviewError}
          </p>
        )}
        {aiReview && (
          <div className="space-y-3" aria-live="polite">
            {aiReviewStale && (
              <p className="rounded-lg border border-primary/30 bg-primary/5 p-2 text-xs text-muted-foreground">
                The code has changed since this feedback was generated.
              </p>
            )}
            <div className="rounded-lg border border-border p-3">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Check className="h-4 w-4 text-primary" />
                {aiReview.verdict === 'ready_for_human_review' ? 'Ready for human review' : 'Changes recommended'}
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{aiReview.summary}</p>
            </div>
            {aiReview.strengths.length > 0 && (
              <div>
                <h4 className="mb-1 text-sm font-medium">What is working</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  {aiReview.strengths.map((strength, index) => <li key={`${index}-${strength}`}>{strength}</li>)}
                </ul>
              </div>
            )}
            {aiReview.findings.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Findings</h4>
                {aiReview.findings.map((finding, index) => (
                  <div key={`${index}-${finding.title}`} className="rounded-lg border border-border p-3 text-sm">
                    <p className="font-medium">
                      <span className="mr-2 uppercase text-xs text-muted-foreground">{finding.severity}</span>
                      {finding.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{finding.requirement}</p>
                    <p className="mt-2 leading-5">{finding.explanation}</p>
                    <p className="mt-2 text-muted-foreground">Suggestion: {finding.suggestion}</p>
                  </div>
                ))}
              </div>
            )}
            {aiReview.nextSteps.length > 0 && (
              <div>
                <h4 className="mb-1 text-sm font-medium">Next steps</h4>
                <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                  {aiReview.nextSteps.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
