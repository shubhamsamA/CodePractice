'use client';

import { useEffect, useState } from 'react';
import { SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/nextjs';
import { Button } from '@/components/ui/Button';
import { Menu, X, Sun, Moon } from 'lucide-react';

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function Header({ onMenuClick, sidebarOpen }: { onMenuClick: () => void; sidebarOpen: boolean }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onMenuClick}
            aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
            aria-controls="app-sidebar"
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-wide text-foreground sm:text-base">Practice workspace</p>
            <p className="hidden text-xs text-muted-foreground sm:block">Solve, run, and improve</p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          {clerkConfigured ? (
            <ClerkAccountActions />
          ) : (
            <span
              className="hidden text-xs text-muted-foreground sm:inline"
              title="Guest mode is active. Add Clerk keys in .env.local to enable accounts."
            >
              Guest mode
            </span>
          )}
        </div>
      </div>
    </header>
  );
}

function ClerkAccountActions() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <UserButton />;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground sm:inline">Guest mode</span>
      <SignInButton
        mode="modal"
        fallbackRedirectUrl="/questions"
        initialValues={{ emailAddress: '' }}
      >
        <Button variant="ghost">Sign in</Button>
      </SignInButton>
      <SignUpButton
        mode="modal"
        fallbackRedirectUrl="/questions"
        initialValues={{ emailAddress: '' }}
      >
        <Button variant="primary">Sign up</Button>
      </SignUpButton>
    </div>
  );
}