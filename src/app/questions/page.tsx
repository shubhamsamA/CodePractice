'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePracticeStore } from '@/lib/store';
import { mergeSampleQuestions } from '@/data/questions';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { ArrowUpRight, CheckCircle2, Clock3, Code2, Plus, Search, X } from 'lucide-react';
import type { Question, UserProgress } from '@/lib/types';

export default function QuestionsPage() {
  const router = useRouter();
  const {
    questions,
    filteredQuestions,
    setQuestions,
    filters,
    setFilters,
    applyFilters,
    progress,
    setCurrentQuestion,
  } = usePracticeStore();
  const [searchQuery, setSearchQuery] = useState(filters.search || '');

  useEffect(() => {
    const updatedQuestions = mergeSampleQuestions(questions);
    if (updatedQuestions !== questions) {
      setQuestions(updatedQuestions);
    }
  }, [questions, setQuestions]);

  const categories = [...new Set(questions.map((question) => question.category))];
  const stats = {
    total: questions.length,
    completed: questions.filter((question) => progress[question.id]?.status === 'completed').length,
    inProgress: questions.filter((question) => progress[question.id]?.status === 'in-progress').length,
    easy: questions.filter((question) => question.difficulty === 'easy').length,
    medium: questions.filter((question) => question.difficulty === 'medium').length,
    hard: questions.filter((question) => question.difficulty === 'hard').length,
  };
  const hasActiveFilters = Boolean(filters.search || filters.category?.length || filters.difficulty?.length);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setFilters({ search: value || undefined });
    applyFilters();
  };

  const handleCategoryChange = (value: string) => {
    setFilters({ category: value ? [value] : undefined });
    applyFilters();
  };

  const handleDifficultyChange = (value: string) => {
    setFilters({ difficulty: value ? [value as Question['difficulty']] : undefined });
    applyFilters();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilters({ search: undefined, category: undefined, difficulty: undefined });
    applyFilters();
  };

  const openQuestion = (question: Question) => {
    setCurrentQuestion(question);
    router.push(`/practice/${question.id}`);
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Practice library</p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">All questions</h1>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Find a challenge, write your solution, and build your skills one problem at a time.
            </p>
          </div>
          <Button onClick={() => router.push('/create')} className="gap-2 self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            Create question
          </Button>
        </header>

        <section className="grid grid-cols-3 gap-2 sm:gap-3" aria-label="Question progress">
          <StatCard label="In library" value={stats.total} icon={Code2} />
          <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} />
          <StatCard label="In progress" value={stats.inProgress} icon={Clock3} />
        </section>

        <section className="rounded-lg border border-border bg-card p-3 sm:p-4" aria-label="Search and filter questions">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_12rem_12rem_auto]">
            <label className="relative block">
              <span className="sr-only">Search questions</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Search by title, topic, or keyword"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label>
              <span className="sr-only">Filter by category</span>
              <select
                value={filters.category?.[0] || ''}
                onChange={(event) => handleCategoryChange(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </label>

            <label>
              <span className="sr-only">Filter by difficulty</span>
              <select
                value={filters.difficulty?.[0] || ''}
                onChange={(event) => handleDifficultyChange(event.target.value)}
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>

            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters} className="h-10 gap-2 px-3 text-muted-foreground">
                <X className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Browse challenges</h2>
              <p className="text-sm text-muted-foreground">
                Showing {filteredQuestions.length} of {stats.total}
              </p>
            </div>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span>Easy <strong className="ml-1 font-semibold text-foreground">{stats.easy}</strong></span>
              <span>Medium <strong className="ml-1 font-semibold text-primary">{stats.medium}</strong></span>
              <span>Hard <strong className="ml-1 font-semibold text-foreground">{stats.hard}</strong></span>
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-card px-6 py-14 text-center">
              <Search className="mx-auto h-8 w-8 text-muted-foreground" />
              <h3 className="mt-4 font-semibold">No questions found</h3>
              <p className="mt-1 text-sm text-muted-foreground">Try a different search or clear your filters.</p>
              {hasActiveFilters && (
                <Button variant="outline" onClick={clearFilters} className="mt-5 gap-2">
                  <X className="h-4 w-4" />
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {filteredQuestions.map((question) => (
                <QuestionGridCard
                  key={question.id}
                  question={question}
                  progress={progress[question.id]}
                  onSelect={() => openQuestion(question)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </MainLayout>
  );
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: typeof Code2 }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3 sm:p-4">
      <div className="flex items-center justify-between gap-1">
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">{label}</p>
        <Icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight sm:mt-3 sm:text-3xl">{value}</p>
    </div>
  );
}

function QuestionGridCard({
  question,
  progress,
  onSelect,
}: {
  question: Question;
  progress?: UserProgress;
  onSelect: () => void;
}) {
  const status = progress?.status || 'not-started';
  const statusLabel = status === 'not-started' ? 'Not started' : status.replace('-', ' ');
  const statusColor = status === 'failed' ? 'text-destructive' : status === 'not-started' ? 'text-muted-foreground' : 'text-primary';

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex h-full w-full flex-col rounded-lg border border-border bg-card p-4 text-left transition-colors hover:border-primary/60 hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{question.category}</span>
        <Badge
          variant="outline"
          className={cn(
            'rounded-full border-border bg-transparent capitalize text-muted-foreground',
            question.difficulty === 'medium' && 'border-primary/40 text-primary',
            question.difficulty === 'hard' && 'border-primary bg-primary text-primary-foreground'
          )}
        >
          {question.difficulty}
        </Badge>
      </div>

      <h3 className="mt-5 text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">{question.title}</h3>
      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">{question.description}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {question.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="rounded-sm bg-muted px-2 py-1 text-xs text-muted-foreground">{tag}</span>
        ))}
        {question.tags.length > 3 && (
          <span className="rounded-sm bg-muted px-2 py-1 text-xs text-muted-foreground">+{question.tags.length - 3}</span>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-border pt-3">
        <span className={cn('text-xs font-medium capitalize', statusColor)}>{statusLabel}</span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
          Open question
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  );
}
