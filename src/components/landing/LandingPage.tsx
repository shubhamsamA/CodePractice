import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Check,
  Code2,
  Eye,
  FlaskConical,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { sampleQuestions } from '@/data/questions';
import { LandingAuthControls } from './LandingAuthControls';

const features = [
  {
    icon: Code2,
    title: 'Learn by building',
    description: 'Turn frontend concepts into small projects you can understand, change, and make your own.',
  },
  {
    icon: Eye,
    title: 'See every change',
    description: 'Preview your React and web projects live, right beside the code you are writing.',
  },
  {
    icon: FlaskConical,
    title: 'Build with confidence',
    description: 'Run focused tests, catch mistakes early, and make each attempt a little better.',
  },
];

const featuredQuestions = sampleQuestions.slice(0, 4);

function difficultyStyle(difficulty: string) {
  if (difficulty === 'easy') return 'text-emerald-400';
  if (difficulty === 'medium') return 'text-yellow-300';
  return 'text-rose-400';
}

export function LandingPage() {
  return (
    <main className="dark min-h-screen overflow-hidden bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <nav className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight" aria-label="CodePractice home">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Braces className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-base">CodePractice</span>
          </Link>

          <div className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">Why practice here</a>
            <a href="#challenges" className="transition-colors hover:text-foreground">Challenges</a>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LandingAuthControls />
            <Link
              href="/questions"
              className="hidden items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 sm:inline-flex"
            >
              Start practicing <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      </header>

      <section className="relative isolate overflow-hidden bg-[#050505] text-white">
        <svg className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-40" aria-hidden="true">
          <defs>
            <pattern id="landing-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0V48" fill="none" stroke="#FFFFFF" strokeOpacity="0.06" />
            </pattern>
            <radialGradient id="landing-glow">
              <stop offset="0%" stopColor="#FACC15" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#landing-grid)" />
          <circle cx="78%" cy="34%" r="420" fill="url(#landing-glow)" />
        </svg>
        <div className="pointer-events-none absolute -right-32 top-12 -z-10 h-96 w-96 rounded-full bg-yellow-400/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10 lg:py-24">
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-yellow-300/30 bg-yellow-300/10 px-3.5 py-2 text-xs font-medium text-yellow-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              A hands-on space for frontend developers
            </div>
            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.05em] text-white sm:text-6xl lg:text-7xl">
              Learn frontend
              <span className="mt-2 block bg-gradient-to-r from-yellow-300 via-yellow-100 to-white bg-clip-text text-transparent">
                by building it.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg sm:leading-8">
              Practice JavaScript and React with real challenges, instant previews, and useful tests.
              Start right away—no account or setup required.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/questions"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-yellow-400 px-5 text-sm font-semibold text-black shadow-lg shadow-yellow-400/20 transition hover:-translate-y-0.5 hover:bg-yellow-300"
              >
                Explore challenges <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/random-practice"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 text-sm font-medium text-white transition hover:border-yellow-300/60 hover:bg-white/5"
              >
                Try a random build <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <Link
              href="/create"
              className="mt-4 inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-yellow-300"
            >
              Or create your own question <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/60">
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-yellow-300" /> Free guest practice</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-yellow-300" /> React + JavaScript</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-yellow-300" /> Instant feedback</span>
            </div>
          </div>

          <HeroIllustration />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-2 gap-6 border-b border-border px-5 py-8 sm:grid-cols-4 sm:px-8">
        {[
          [String(sampleQuestions.length), 'practice challenges'],
          ['4', 'editor modes'],
          ['Live', 'component preview'],
          ['Free', 'guest practice'],
        ].map(([value, label]) => (
          <div key={label} className="border-l border-border pl-4 first:border-primary">
            <p className="text-2xl font-semibold tracking-tight sm:text-3xl">{value}</p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
          </div>
        ))}
      </section>

      <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Built to help you improve</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A better loop for learning.</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">
            Move from reading about a concept to using it in a small, testable project.
          </p>
        </div>
        <div className="grid gap-10 md:grid-cols-3 md:gap-8">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="group">
              <div className="mb-6 flex items-center justify-between">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary/15">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-medium tracking-[0.18em] text-muted-foreground/70">
                  0{index + 1}
                </span>
              </div>
              <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="challenges" className="relative isolate overflow-hidden border-y border-border bg-card/30">
        <div className="pointer-events-none absolute -left-40 top-1/3 -z-10 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">A good place to start</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Pick something. Make it work.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Short, practical exercises help you focus on one useful idea at a time.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {featuredQuestions.map((question) => (
              <Link
                key={question.id}
                href={`/practice/${question.id}`}
                className="group relative flex min-h-64 flex-col overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-br from-card via-card to-background p-5 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 sm:p-6"
              >
                <div className="mb-8 flex items-center justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Code2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className={`rounded-full border border-border/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${difficultyStyle(question.difficulty)}`}>
                    {question.difficulty}
                  </span>
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{question.category}</span>
                <h3 className="mt-2 text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">{question.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">{question.description}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-xs font-semibold text-foreground">
                  Try this challenge
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border/70 bg-background/50 p-5 sm:flex-row sm:items-center sm:px-6">
            <p className="text-sm text-muted-foreground">Looking for a specific topic or difficulty?</p>
            <Link href="/questions" className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80">
              Browse all {sampleQuestions.length} challenges <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
        <div className="relative isolate overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/15 via-card to-violet-500/10 px-6 py-10 sm:px-10 sm:py-12 lg:px-14">
          <svg className="pointer-events-none absolute right-0 top-0 -z-10 h-full w-1/2 opacity-40" viewBox="0 0 400 260" fill="none" aria-hidden="true">
            <circle cx="340" cy="40" r="115" stroke="currentColor" strokeOpacity=".22" />
            <circle cx="340" cy="40" r="80" stroke="currentColor" strokeOpacity=".18" />
            <circle cx="340" cy="40" r="45" stroke="currentColor" strokeOpacity=".14" />
            <path d="M160 260 400 20M230 260 400 90M300 260 400 160" stroke="currentColor" strokeOpacity=".12" />
          </svg>
          <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Your next line starts here
              </p>
              <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Make your next idea real.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
                Choose a challenge and start coding now. Sign in only when you want to sync your work.
              </p>
            </div>
            <Link
              href="/questions"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90"
            >
              Start practicing <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Braces className="h-4 w-4" aria-hidden="true" />
            </span>
            CodePractice
          </Link>
          <p>Practice JavaScript and React by building, running, and improving.</p>
          <div className="flex items-center gap-5">
            <Link href="/questions" className="transition-colors hover:text-primary">Challenges</Link>
            <Link href="/random-practice" className="transition-colors hover:text-primary">Random practice</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[660px]">
      <div className="pointer-events-none absolute inset-8 rounded-full bg-yellow-400/20 blur-3xl" />
      <svg
        viewBox="0 0 640 480"
        className="relative h-auto w-full drop-shadow-[0_32px_80px_rgba(0,0,0,0.5)]"
        role="img"
        aria-label="CodePractice editor showing a React counter beside its live preview"
      >
        <defs>
          <linearGradient id="editor-shell" x1="30" y1="20" x2="610" y2="460" gradientUnits="userSpaceOnUse">
            <stop stopColor="#111111" />
            <stop offset="1" stopColor="#050505" />
          </linearGradient>
          <linearGradient id="preview-visual" x1="430" y1="190" x2="575" y2="340" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FACC15" />
            <stop offset="1" stopColor="#FDE047" />
          </linearGradient>
          <pattern id="editor-dots" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#FFFFFF" fillOpacity=".1" />
          </pattern>
        </defs>

        <rect x="16" y="16" width="608" height="448" rx="28" fill="url(#editor-shell)" stroke="#FFFFFF" strokeOpacity=".2" />
        <rect x="17" y="17" width="606" height="447" rx="28" fill="url(#editor-dots)" />
        <path d="M17 76H623" stroke="#FFFFFF" strokeOpacity=".16" />
        <circle cx="43" cy="47" r="5" fill="#FFFFFF" />
        <circle cx="62" cy="47" r="5" fill="#FACC15" />
        <circle cx="81" cy="47" r="5" fill="#FFFFFF" />
        <text x="109" y="51" fill="#FFFFFF" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">counter.jsx</text>
        <rect x="535" y="34" width="60" height="26" rx="13" fill="#FACC15" fillOpacity=".18" />
        <text x="550" y="51" fill="#FDE047" fontFamily="ui-sans-serif, system-ui" fontSize="10" fontWeight="600">REACT</text>

        <rect x="35" y="96" width="350" height="342" rx="18" fill="#080808" stroke="#FFFFFF" strokeOpacity=".14" />
        <text x="56" y="127" fill="#FFFFFF" fillOpacity=".65" fontFamily="ui-sans-serif, system-ui" fontSize="11">App.jsx</text>
        <path d="M55 141H365" stroke="#FFFFFF" strokeOpacity=".1" />
        <text x="55" y="175" fill="#FFFFFF" fillOpacity=".35" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11">01</text>
        <text x="82" y="175" fill="#FDE047" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">function Counter() {'{'}</text>
        <text x="55" y="207" fill="#FFFFFF" fillOpacity=".35" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11">02</text>
        <text x="82" y="207" fill="#FFFFFF" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">const [count, setCount]</text>
        <text x="99" y="231" fill="#FFFFFF" fillOpacity=".8" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">= useState(0);</text>
        <text x="55" y="267" fill="#FFFFFF" fillOpacity=".35" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11">03</text>
        <text x="82" y="267" fill="#FDE047" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">return (</text>
        <rect x="75" y="282" width="286" height="32" rx="7" fill="#FACC15" fillOpacity=".12" />
        <text x="98" y="302" fill="#FFFFFF" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11">&lt;button onClick=&#123;...&#125;&gt;</text>
        <text x="114" y="337" fill="#FDE047" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11">Count: &#123;count&#125;</text>
        <text x="98" y="361" fill="#FFFFFF" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11">&lt;/button&gt;</text>
        <text x="82" y="385" fill="#FDE047" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">);</text>
        <text x="55" y="411" fill="#FFFFFF" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12">{'}'}</text>

        <rect x="402" y="96" width="203" height="342" rx="18" fill="#0A0A0A" stroke="#FFFFFF" strokeOpacity=".14" />
        <text x="421" y="127" fill="#FFFFFF" fontFamily="ui-sans-serif, system-ui" fontSize="11" fontWeight="600">Live preview</text>
        <circle cx="579" cy="123" r="4" fill="#FACC15" />
        <path d="M421 141H586" stroke="#FFFFFF" strokeOpacity=".1" />
        <rect x="419" y="160" width="169" height="220" rx="15" fill="#FFFFFF" />
        <circle cx="503" cy="207" r="27" fill="url(#preview-visual)" fillOpacity=".2" />
        <path d="M491 207H515M503 195V219" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
        <text x="454" y="260" fill="#111111" fontFamily="ui-sans-serif, system-ui" fontSize="14" fontWeight="700">Counter</text>
        <text x="452" y="281" fill="#555555" fontFamily="ui-sans-serif, system-ui" fontSize="9">Click to update state</text>
        <rect x="448" y="303" width="111" height="42" rx="12" fill="url(#preview-visual)" />
        <text x="471" y="329" fill="#111111" fontFamily="ui-sans-serif, system-ui" fontSize="12" fontWeight="700">Count: 3</text>
        <text x="421" y="408" fill="#FFFFFF" fillOpacity=".55" fontFamily="ui-sans-serif, system-ui" fontSize="9">Updates as you code</text>
      </svg>

      <div className="absolute -left-2 top-1/4 hidden items-center gap-2 rounded-full border border-border/80 bg-card/95 px-3 py-2 text-xs font-medium shadow-xl backdrop-blur sm:flex">
        <Terminal className="h-4 w-4 text-yellow-300" aria-hidden="true" />
        App.jsx
      </div>
      <div className="absolute -bottom-4 right-3 flex items-center gap-2 rounded-full border border-border/80 bg-card/95 px-3 py-2 text-xs font-medium shadow-xl backdrop-blur sm:right-6">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow-400/15 text-yellow-300">
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        Tests passing
      </div>
      <div className="absolute -right-2 top-10 hidden items-center gap-2 rounded-full border border-border/80 bg-card/95 px-3 py-2 text-xs font-medium shadow-xl backdrop-blur sm:flex">
        <Play className="h-3.5 w-3.5 fill-current text-yellow-300" aria-hidden="true" />
        Run preview
      </div>
    </div>
  );
}
