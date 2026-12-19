'use client';

import { SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/nextjs';

const clerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

export function LandingAuthControls() {
  if (!clerkConfigured) {
    return <span className="text-xs text-muted-foreground">Guest mode</span>;
  }

  return <ConfiguredAuthControls />;
}

function ConfiguredAuthControls() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <UserButton />;
  }

  return (
    <div className="flex items-center gap-2">
      <SignInButton
        mode="modal"
        fallbackRedirectUrl="/questions"
        initialValues={{ emailAddress: '' }}
      >
        <button
          type="button"
          className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          Sign in
        </button>
      </SignInButton>
      <SignUpButton
        mode="modal"
        fallbackRedirectUrl="/questions"
        initialValues={{ emailAddress: '' }}
      >
        <button
          type="button"
          className="rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Sign up
        </button>
      </SignUpButton>
    </div>
  );
}
