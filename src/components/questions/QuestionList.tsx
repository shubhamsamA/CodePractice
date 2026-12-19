'use client';

import { useState, useMemo } from 'react';
import { usePracticeStore } from '@/lib/store';
import { QuestionCard } from './QuestionCard';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { Search, Filter, X, ChevronDown } from 'lucide-react';
import type { Question, QuestionFilters } from '@/lib/types';

const categories = ['JavaScript', 'React', 'Algorithms', 'Data Structures', 'CSS', 'TypeScript'];
const difficulties = ['easy', 'medium', 'hard'] as const;

import { useRouter } from 'next/navigation';

export function QuestionList() {
  const { 
    filteredQuestions, 
    currentQuestion, 
    filters, 
    setFilters, 
    applyFilters,
    progress,
    setCurrentQuestion
  } = usePracticeStore();
  const [searchQuery, setSearchQuery] = useState(filters.search || '');
  const [showFilters, setShowFilters] = useState(false);
  const router = useRouter();

  const handleSelectQuestion = (q: Question) => {
    setCurrentQuestion(q);
    router.push(`/practice/${q.id}`);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setFilters({ search: value || undefined });
    applyFilters();
  };

  const handleCategoryChange = (value: string) => {
    const newCategories = value ? [value] : [];
    setFilters({ category: newCategories.length ? newCategories : undefined });
    applyFilters();
  };

  const handleDifficultyChange = (value: string) => {
    const newDifficulties = value ? [value as Question['difficulty']] : [];
    setFilters({ difficulty: newDifficulties.length ? newDifficulties : undefined });
    applyFilters();
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilters({ search: undefined, category: undefined, difficulty: undefined });
    applyFilters();
  };

  const hasActiveFilters = filters.search || filters.category?.length || filters.difficulty?.length;

  const stats = useMemo(() => {
    const allQuestions = usePracticeStore.getState().questions;
    const completed = allQuestions.filter(q => progress[q.id]?.status === 'completed').length;
    const inProgress = allQuestions.filter(q => progress[q.id]?.status === 'in-progress').length;
    return { total: allQuestions.length, completed, inProgress };
  }, [progress]);

  return (
    <div className="flex flex-col h-full">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 border-b border-border">
        <div>
          <h2 className="text-xl font-semibold">Practice Questions</h2>
          <p className="text-sm text-muted-foreground">
            {stats.completed} of {stats.total} completed • {stats.inProgress} in progress
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={cn('gap-1', hasActiveFilters && 'bg-primary/10 border-primary text-primary')}
          >
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
            {hasActiveFilters && <span className="text-xs">({(
              (filters.category?.length || 0) + 
              (filters.difficulty?.length || 0) + 
              (filters.search ? 1 : 0)
            )})</span>}
          </Button>
          
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
              <X className="h-4 w-4" />
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4 border-b border-border">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search questions..."
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Advanced Filters */}
      {showFilters && (
        <div className="p-4 border-b border-border bg-muted/30 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <Select
                options={[{ value: '', label: 'All Categories' }, ...categories.map(c => ({ value: c, label: c }))]}
                value={filters.category?.[0] || ''}
                onChange={(e) => handleCategoryChange(e.target.value)}
                placeholder="All Categories"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Difficulty</label>
              <Select
                options={[
                  { value: '', label: 'All Difficulties' },
                  ...difficulties.map(d => ({ value: d, label: d.charAt(0).toUpperCase() + d.slice(1) }))
                ]}
                value={filters.difficulty?.[0] || ''}
                onChange={(e) => handleDifficultyChange(e.target.value)}
                placeholder="All Difficulties"
              />
            </div>
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="flex-1 overflow-y-auto p-4">
        {filteredQuestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <Search className="h-12 w-12 mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No questions found</h3>
            <p className="text-sm mb-4">
              {hasActiveFilters 
                ? 'Try adjusting your filters' 
                : 'No questions available yet'}
            </p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearFilters} className="gap-1">
                <X className="h-4 w-4" />
                Clear Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((question) => (
              <QuestionCard
                key={question.id}
                question={question}
                onSelect={handleSelectQuestion}
                isActive={currentQuestion?.id === question.id}
                showProgress
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}