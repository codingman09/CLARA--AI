import { motion } from 'framer-motion';
import {
  Sparkles,
  ImagePlus,
  FileText,
  Mic,
  Globe,
  ArrowRight,
  Sun,
  Moon,
  CheckCircle2,
  ShieldCheck,
  Zap,
} from 'lucide-react';

const FEATURES = [
  {
    icon: Globe,
    title: 'Real-Time Web & Research',
    description:
      'CLARA searches the web and fetches live pages to give you accurate, up-to-date answers.',
    accent: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  },
  {
    icon: ImagePlus,
    title: 'Photo & Vision Analysis',
    description:
      'Attach or snap any photo. CLARA understands images and answers your questions about them.',
    accent: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  },
  {
    icon: FileText,
    title: 'File & Document Reading',
    description:
      'Upload notes, code, CSVs, JSON, or documents and ask CLARA to summarize or explain them.',
    accent: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  },
  {
    icon: Mic,
    title: 'Voice-to-Text Input',
    description:
      'Speak naturally using your microphone and watch CLARA transcribe your words in real time.',
    accent: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create your free account',
    desc: 'Sign up in seconds with your name, email, and password.',
  },
  {
    step: '02',
    title: 'Ask, speak, or attach',
    desc: 'Type a question, use your mic, or attach photos and files.',
  },
  {
    step: '03',
    title: 'Get clear, instant answers',
    desc: 'CLARA reasons through your request and delivers structured responses.',
  },
];

export default function LandingPage({ onOpenAuth, isDark, onToggleTheme }) {
  return (
    <div
      className={`min-h-screen w-full transition-colors duration-200 ${
        isDark
          ? 'bg-[#0b0e11] text-zinc-100 bg-dot-dark'
          : 'bg-[#faf9f6] text-zinc-900 bg-dot-light'
      }`}
    >
      {/* Ambient background orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={`absolute -top-32 right-1/4 h-96 w-96 rounded-full blur-3xl ${
            isDark ? 'bg-emerald-500/12' : 'bg-emerald-400/15'
          }`}
        />
        <div
          className={`absolute bottom-0 left-1/4 h-96 w-96 rounded-full blur-3xl ${
            isDark ? 'bg-teal-500/10' : 'bg-emerald-300/15'
          }`}
        />
      </div>

      {/* Top Navbar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md transition-colors ${
          isDark
            ? 'border-zinc-800/80 bg-[#0b0e11]/90 text-zinc-100'
            : 'border-zinc-200/80 bg-[#faf9f6]/90 text-zinc-900'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm shadow-emerald-600/20">
              <span className="text-base font-bold tracking-tight">C</span>
            </div>
            <div>
              <span className="block text-base font-bold tracking-wide">CLARA</span>
              <span
                className={`block text-[10px] font-semibold ${
                  isDark ? 'text-emerald-400' : 'text-emerald-700'
                }`}
              >
                Personal AI Agent
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleTheme}
              className={`rounded-xl p-2 transition ${
                isDark
                  ? 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                  : 'text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900'
              }`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className={`rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                isDark
                  ? 'text-zinc-100 hover:bg-zinc-800'
                  : 'text-zinc-800 hover:bg-zinc-200/70'
              }`}
            >
              Sign in
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
            >
              Create free account
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className={`relative border-b px-4 pb-20 pt-16 text-center transition-colors sm:px-6 sm:pt-24 ${
          isDark
            ? 'border-zinc-800/80 bg-gradient-to-b from-[#11161d] via-[#0d1117] to-[#0b0e11] text-white'
            : 'border-zinc-200/70 bg-gradient-to-b from-white via-[#faf9f6] to-[#f2f5f3] text-zinc-900'
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-5xl"
        >
          <div
            className={`mb-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold tracking-wide ${
              isDark
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300'
                : 'border-emerald-600/25 bg-emerald-50 text-emerald-700'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            MEET CLARA — YOUR PERSONAL AI AGENT
          </div>

          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight sm:text-6xl">
            Think faster, create smarter with{' '}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
              CLARA
            </span>
          </h1>

          <p
            className={`mx-auto mt-5 max-w-2xl text-base font-medium leading-relaxed sm:text-lg ${
              isDark ? 'text-zinc-300' : 'text-zinc-600'
            }`}
          >
            Chat naturally, speak with voice-to-text, attach photos for instant visual analysis,
            and upload files. Everything you need in one fast, distraction-free workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
            >
              <span>Create free account</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className={`inline-flex items-center gap-2 rounded-2xl border px-6 py-3.5 text-sm font-bold transition ${
                isDark
                  ? 'border-zinc-700 bg-zinc-800/80 text-white hover:bg-zinc-700'
                  : 'border-zinc-300 bg-white text-zinc-800 shadow-2xs hover:bg-zinc-50'
              }`}
            >
              Sign in to CLARA
            </button>
          </div>

          <div
            className={`mt-8 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold ${
              isDark ? 'text-zinc-300' : 'text-zinc-600'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Free to start
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-500" /> Private chat history
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-emerald-500" /> Powered by LangGraph
            </span>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Everything CLARA can do for you
          </h2>
          <p className={`mt-2 text-sm ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
            Built to handle text, voice, images, and documents seamlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
                className={`rounded-2xl border p-6 backdrop-blur-sm ${
                  isDark
                    ? 'border-zinc-800/90 bg-zinc-900/60'
                    : 'border-zinc-200/80 bg-white/85 shadow-2xs'
                }`}
              >
                <div className={`mb-4 inline-flex rounded-xl p-3 ${feat.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold">{feat.title}</h3>
                <p
                  className={`mt-2 text-sm leading-relaxed ${
                    isDark ? 'text-zinc-400' : 'text-zinc-600'
                  }`}
                >
                  {feat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div
          className={`rounded-3xl border p-8 sm:p-12 transition-colors ${
            isDark
              ? 'border-zinc-800 bg-zinc-900/80 text-white'
              : 'border-zinc-200 bg-white text-zinc-900 shadow-sm'
          }`}
        >
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">How CLARA works</h2>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.step} className="space-y-2">
                <span className="text-xs font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
                  STEP {s.step}
                </span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className={`text-sm leading-relaxed ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer
        className={`border-t py-8 text-center text-xs ${
          isDark ? 'border-zinc-800/80 text-zinc-500' : 'border-zinc-200/80 text-zinc-500'
        }`}
      >
        <p>© {new Date().getFullYear()} CLARA AI Agent. All rights reserved.</p>
      </footer>
    </div>
  );
}
