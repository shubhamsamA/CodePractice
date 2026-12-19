'use client';

import { usePracticeStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import type { Question } from '@/lib/types';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Code, 
  Zap,
  Plus 
} from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  onSelect: (question: Question) => void;
  isActive?: boolean;
  showProgress?: boolean;
}

const difficultyConfig = {
  easy: { label: 'Easy', color: 'success', icon: Zap },
  medium: { label: 'Medium', color: 'warning', icon: Zap },
  hard: { label: 'Hard', color: 'destructive', icon: Zap },
} as const;

const statusConfig = {
  'not-started': { icon: Code, color: 'text-muted-foreground', label: 'Not Started' },
  'in-progress': { icon: Clock, color: 'text-yellow-500', label: 'In Progress' },
  'completed': { icon: CheckCircle2, color: 'text-green-500', label: 'Completed' },
  'failed': { icon: XCircle, color: 'text-red-500', label: 'Failed' },
} as const;

export function QuestionCard({ question, onSelect, isActive, showProgress = true }: QuestionCardProps) {
  const { progress } = usePracticeStore();
  const questionProgress = progress[question.id];
  const status = questionProgress?.status || 'not-started';
  const statusInfo = statusConfig[status];
  const difficultyInfo = difficultyConfig[question.difficulty];
  const DifficultyIcon = difficultyInfo.icon;

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        isActive && 'ring-2 ring-primary border-primary'
      )}
      onClick={() => onSelect(question)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg truncate">{question.title}</CardTitle>
              {question.isCustom && (
                <Badge variant="outline" className="text-xs">
                  <Plus className="h-3 w-3 mr-1" />
                  Custom
                </Badge>
              )}
            </div>
            <CardDescription className="text-sm line-clamp-2">{question.description}</CardDescription>
          </div>
          {showProgress && (
            <div className="flex flex-col items-end gap-1">
              <span className={cn(statusInfo.color, 'font-medium')}>
                {statusInfo.label}
              </span>
              <Badge variant={difficultyInfo.color as any} className="gap-1">
                <DifficultyIcon className="h-3 w-3" />
                {difficultyInfo.label}
              </Badge>
            </div>
          )}
        </div>
        
        <div className="flex flex-wrap gap-1.5 mt-3">
          {question.tags.slice(0, 4).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
          {question.tags.length > 4 && (
            <Badge variant="outline" className="text-xs">
              +{question.tags.length - 4}
            </Badge>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Code className="h-3.5 w-3.5" />
              {question.category}
            </span>
            {questionProgress?.attempts && (
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {questionProgress.attempts} attempt{questionProgress.attempts !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          
          <Button 
            variant={isActive ? 'primary' : 'outline'} 
            size="sm"
            className="w-full sm:w-auto"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(question);
            }}
          >
            {isActive ? 'Current' : 'Start'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}