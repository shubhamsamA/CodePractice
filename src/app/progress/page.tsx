'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { MainLayout } from '@/components/layout/MainLayout';
import { usePracticeStore } from '@/lib/store';
import { mergeSampleQuestions } from '@/data/questions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { cn } from '@/lib/utils/cn';
import type { Question, UserProgress } from '@/lib/types';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  CircleDot,
  Clock3,
  Code2,
  ListChecks,
  Target,
  TrendingUp,
} from 'lucide-react';

const difficultyConfig = {
  easy: { label: 'Easy', color: 'success' },
  medium: { label: 'Medium', color: 'warning' },
  hard: { label: 'Hard', color: 'destructive' },
} as const;

const statusVariants: Record<UserProgress['status'], 'success' | 'warning' | 'outline' | 'destructive'> = {
  completed: 'success',
  'in-progress': 'warning',
  'not-started': 'outline',
  failed: 'destructive',
};

export default function ProgressPage() {
  const { questions, setQuestions, progress, user, setUser } = usePracticeStore();

  useEffect(() => {
    const updatedQuestions = mergeSampleQuestions(questions);
    if (updatedQuestions !== questions) {
      setQuestions(updatedQuestions);
    }
    if (!user) {
      setUser({
        id: 'local-user',
        name: 'Practice User',
        progress: {},
        createdQuestions: [],
        createdAt: new Date().toISOString(),
      });
    }
  }, [questions, user, setQuestions, setUser]);

  const completedQuestions = questions.filter(q => progress[q.id]?.status === 'completed');
  const inProgressQuestions = questions.filter(q => progress[q.id]?.status === 'in-progress');
  const notStartedQuestions = questions.filter(q => !progress[q.id] || progress[q.id]?.status === 'not-started');

  const stats = {
    total: questions.length,
    completed: completedQuestions.length,
    inProgress: inProgressQuestions.length,
    notStarted: notStartedQuestions.length,
    completionRate: questions.length > 0 ? Math.round((completedQuestions.length / questions.length) * 100) : 0,
    totalAttempts: Object.values(progress).reduce((sum, p) => sum + p.attempts, 0),
  };

  const difficultyStats = (['easy', 'medium', 'hard'] as const).map((difficulty) => {
    const matchingQuestions = questions.filter((question) => question.difficulty === difficulty);
    return {
      difficulty,
      completed: matchingQuestions.filter((question) => progress[question.id]?.status === 'completed').length,
      total: matchingQuestions.length,
    };
  });

  const categoryStats = questions.reduce((acc, q) => {
    if (!acc[q.category]) {
      acc[q.category] = { total: 0, completed: 0 };
    }
    acc[q.category].total++;
    if (progress[q.id]?.status === 'completed') {
      acc[q.category].completed++;
    }
    return acc;
  }, {} as Record<string, { total: number; completed: number }>);

  const nextQuestion = inProgressQuestions[0] ?? notStartedQuestions[0];
  const startHref = nextQuestion ? `/practice/${nextQuestion.id}` : '/questions';
  const defaultTab = inProgressQuestions.length > 0
    ? 'in-progress'
    : completedQuestions.length > 0
      ? 'completed'
      : 'not-started';

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Learning dashboard</p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Your progress</h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
              A clear view of what you have solved, what you are working on, and where to go next.
            </p>
          </div>
          <Link
            href="/questions"
            className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-muted sm:self-auto"
          >
            Browse challenges
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <section className="relative isolate overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-violet-500/10 p-6 shadow-sm sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="grid items-center gap-8 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/70 px-3 py-1 text-xs font-medium text-primary">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                Your learning journey
              </div>
              <h2 className="max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
                {stats.completed > 0 ? 'Every solved challenge moves you forward.' : 'Build momentum, one challenge at a time.'}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                {stats.completed > 0
                  ? `You have completed ${stats.completed} of ${stats.total} challenges. Keep going and turn your progress into a habit.`
                  : 'Your dashboard will grow as you practice. Start a challenge and your progress will show up here.'}
              </p>
              <Link
                href={startHref}
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                {inProgressQuestions.length > 0 ? 'Continue practicing' : 'Start a challenge'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="flex items-center gap-5 rounded-2xl border border-border/70 bg-background/75 p-5 backdrop-blur sm:gap-6 sm:p-6">
              <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
                <svg viewBox="0 0 100 100" className="-rotate-90" role="img" aria-label={`${stats.completionRate}% completed`}>
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={264}
                    strokeDashoffset={264 - (264 * stats.completionRate / 100)}
                    strokeLinecap="round"
                    className="text-primary transition-all duration-700"
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold tracking-tight">
                  {stats.completionRate}%
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Library completed</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight">{stats.completed}<span className="text-base font-medium text-muted-foreground"> / {stats.total}</span></p>
                <p className="mt-1 text-xs text-muted-foreground">challenges solved</p>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Progress summary" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title="Completed" value={stats.completed} icon={CheckCircle2} accent="text-emerald-500" detail="Challenges solved" />
          <StatCard title="In progress" value={stats.inProgress} icon={Clock3} accent="text-amber-500" detail="Ready to pick up again" />
          <StatCard title="Not started" value={stats.notStarted} icon={CircleDot} accent="text-sky-500" detail="Waiting in your library" />
          <StatCard title="Attempts" value={stats.totalAttempts} icon={Code2} accent="text-violet-500" detail="Total practice sessions" />
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-lg">Progress by difficulty</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">Challenges completed in each level</p>
                </div>
                <Target className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              {difficultyStats.map(({ difficulty, completed, total }) => (
                <DifficultyProgress
                  key={difficulty}
                  difficulty={difficulty}
                  completed={completed}
                  total={total}
                />
              ))}
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <CardTitle className="text-lg">Milestones</CardTitle>
                  <p className="mt-1 text-sm text-muted-foreground">Small wins that mark your progress</p>
                </div>
                <Award className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 2xl:grid-cols-4">
              <Milestone icon={Check} label="First solve" earned={stats.completed >= 1} />
              <Milestone icon={Code2} label="5 solved" earned={stats.completed >= 5} />
              <Milestone icon={TrendingUp} label="10 solved" earned={stats.completed >= 10} />
              <Milestone icon={Award} label="All solved" earned={stats.total > 0 && stats.completed === stats.total} />
            </CardContent>
          </Card>
        </section>

        <Tabs defaultValue={defaultTab} className="w-full">
          <div className="flex flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Challenge activity</h2>
              <p className="mt-1 text-sm text-muted-foreground">Open a challenge to continue or review your work.</p>
            </div>
            <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-muted/70 p-1 sm:w-auto sm:grid-cols-4">
              <TabsTrigger value="in-progress" className="px-3 py-2 text-xs sm:text-sm">In progress <span className="ml-1 opacity-70">{stats.inProgress}</span></TabsTrigger>
              <TabsTrigger value="completed" className="px-3 py-2 text-xs sm:text-sm">Completed <span className="ml-1 opacity-70">{stats.completed}</span></TabsTrigger>
              <TabsTrigger value="not-started" className="px-3 py-2 text-xs sm:text-sm">Not started <span className="ml-1 opacity-70">{stats.notStarted}</span></TabsTrigger>
              <TabsTrigger value="by-category" className="px-3 py-2 text-xs sm:text-sm">Categories</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="in-progress" className="mt-4 space-y-3">
            {inProgressQuestions.length === 0 ? (
              <EmptyState icon={Clock3} title="Nothing in progress yet" description="Start a challenge and it will appear here so you can pick up where you left off." />
            ) : (
              inProgressQuestions.map((question) => (
                <ProgressQuestionCard key={question.id} question={question} progress={progress[question.id]} />
              ))
            )}
          </TabsContent>
          <TabsContent value="completed" className="mt-4 space-y-3">
            {completedQuestions.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="No completed challenges yet" description="Finish a challenge and you will find it here." />
            ) : (
              completedQuestions.map((question) => (
                <ProgressQuestionCard key={question.id} question={question} progress={progress[question.id]} />
              ))
            )}
          </TabsContent>

          <TabsContent value="not-started" className="mt-4 space-y-3">
            {notStartedQuestions.length === 0 ? (
              <EmptyState icon={ListChecks} title="You have explored every challenge" description="All challenges have a status. Keep practicing to improve your solutions." />
            ) : (
              notStartedQuestions.map((question) => (
                <ProgressQuestionCard key={question.id} question={question} progress={progress[question.id]} />
              ))
            )}
          </TabsContent>
          <TabsContent value="by-category" className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Object.entries(categoryStats).map(([category, categoryProgress]) => (
              <CategoryProgressCard key={category} category={category} stats={categoryProgress} />
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}

function StatCard({
  title,
  value,
  icon: Icon,
  accent,
  detail,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  detail: string;
}) {
  return (
    <Card className="rounded-2xl transition-shadow hover:shadow-md">
      <CardContent className="flex items-start justify-between gap-4 p-5">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl', accent)}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}

function DifficultyProgress({
  difficulty,
  completed,
  total,
}: {
  difficulty: keyof typeof difficultyConfig;
  completed: number;
  total: number;
}) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const barColor = {
    easy: 'bg-emerald-500',
    medium: 'bg-amber-500',
    hard: 'bg-rose-500',
  }[difficulty];

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className={cn('h-2 w-2 rounded-full', barColor)} />
          <span className="text-sm font-medium">{difficultyConfig[difficulty].label}</span>
        </div>
        <span className="text-sm tabular-nums text-muted-foreground">{completed} / {total}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`${difficultyConfig[difficulty].label} challenges completed`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div className={cn('h-full rounded-full transition-all duration-500', barColor)} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}

function Milestone({
  icon: Icon,
  label,
  earned,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  earned: boolean;
}) {
  return (
    <div className={cn(
      'flex min-h-20 items-center gap-3 rounded-xl border p-3 transition-colors',
      earned ? 'border-primary/20 bg-primary/5' : 'border-border bg-muted/30'
    )}>
      <div className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
        earned ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
      )}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className={cn('text-sm font-medium', !earned && 'text-muted-foreground')}>{label}</p>
        <p className="text-xs text-muted-foreground">{earned ? 'Unlocked' : 'Keep practicing'}</p>
      </div>
    </div>
  );
}

function ProgressQuestionCard({
  question,
  progress: questionProgress,
}: {
  question: Question;
  progress?: UserProgress;
}) {
  const status = questionProgress?.status || 'not-started';
  const diffInfo = difficultyConfig[question.difficulty];

  return (
    <Link
      href={`/practice/${question.id}`}
      className="group block rounded-2xl border border-border bg-card p-4 transition-all hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
      aria-label={`Open ${question.title}, ${status.replace('-', ' ')}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <h3 className="font-semibold tracking-tight transition-colors group-hover:text-primary">{question.title}</h3>
            <Badge variant={diffInfo.color} className="text-xs">{diffInfo.label}</Badge>
            <Badge variant={statusVariants[status]} className="text-xs">
              {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
            </Badge>
          </div>
          <p className="line-clamp-2 text-sm leading-5 text-muted-foreground">{question.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {question.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs font-normal">{tag}</Badge>
            ))}
            {questionProgress?.attempts ? (
              <span className="text-xs text-muted-foreground">
                {questionProgress.attempts} attempt{questionProgress.attempts === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-3">
          {questionProgress?.completedAt ? (
            <span className="text-xs text-muted-foreground">
              {new Date(questionProgress.completedAt).toLocaleDateString()}
            </span>
          ) : null}
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-all group-hover:border-primary/30 group-hover:bg-primary/5 group-hover:text-primary">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function CategoryProgressCard({
  category,
  stats,
}: {
  category: string;
  stats: { total: number; completed: number };
}) {
  const percentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <Card className="rounded-2xl">
      <CardContent className="p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-medium">{category}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{stats.completed} of {stats.total} completed</p>
            </div>
          </div>
          <span className="text-sm font-semibold tabular-nums">{percentage}%</span>
        </div>
        <Progress value={percentage} className="h-2" aria-label={`${category} progress`} />
      </CardContent>
    </Card>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{description}</p>
    </div>
  );
}