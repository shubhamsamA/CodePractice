'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { 
  X, 
  Code, 
  Plus, 
  BookOpen, 
  Trophy,
  Settings,
  Shuffle,
} from 'lucide-react';

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

const navigation = [
  { name: 'Practice', href: '/practice', icon: Code },
  { name: 'Random Practice', href: '/random-practice', icon: Shuffle },
  { name: 'Questions', href: '/questions', icon: BookOpen },
  { name: 'Create', href: '/create', icon: Plus },
  { name: 'Progress', href: '/progress', icon: Trophy },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function Sidebar(props: SidebarProps) {
  if (!clerkConfigured) return <SidebarContent {...props} homeHref="/" />;
  return <AuthenticatedSidebar {...props} />;
}

function AuthenticatedSidebar(props: SidebarProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const homeHref = isLoaded && isSignedIn ? '/practice' : '/';

  return <SidebarContent {...props} homeHref={homeHref} />;
}

function SidebarContent({
  isOpen,
  onToggle,
  homeHref,
}: SidebarProps & { homeHref: string }) {
  const pathname = usePathname();

  return (
    <aside
      id="app-sidebar"
      aria-hidden={!isOpen}
      className={cn(
        'fixed left-0 top-0 z-40 h-screen bg-card border-r border-border transition-all duration-300 flex flex-col',
        isOpen ? 'w-64' : 'invisible w-0 overflow-hidden'
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-border">
        <Link href={homeHref} className="flex items-center gap-2" title="CodePractice">
          <Code className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg">CodePractice</span>
        </Link>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="ml-auto"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Main navigation">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => {
                if (window.matchMedia('(max-width: 1023px)').matches) {
                  onToggle();
                }
              }}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={cn('h-5 w-5 flex-shrink-0', isActive && 'text-current')} aria-hidden="true" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2 text-sm">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
            <Code className="h-4 w-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">Welcome!</p>
            <p className="text-xs text-muted-foreground">Start coding to track progress</p>
          </div>
        </div>
      </div>
    </aside>
  );
}