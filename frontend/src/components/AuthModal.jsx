import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Lock, User, KeyRound, AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react';

const USERS_KEY = 'clara_users';

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveStoredUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onSuccess, isDark }) {
  const [mode, setMode] = useState(initialMode); // 'signup' | 'login' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // Forgot password state
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setInfo('');
      setGeneratedCode('');
      setEnteredCode('');
      setNewPassword('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
    setGeneratedCode('');
    setEnteredCode('');
    setNewPassword('');
  };

  const handleSignup = (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || password.length < 4) {
      setError('Please enter your name, email, and a password (at least 4 characters).');
      return;
    }

    const users = getStoredUsers();
    if (users.some((u) => u.email === trimmedEmail)) {
      setError('An account with this email already exists. Please sign in.');
      return;
    }

    const newUser = { name: trimmedName, email: trimmedEmail, password };
    saveStoredUsers([...users, newUser]);
    onSuccess({ name: newUser.name, email: newUser.email });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    const users = getStoredUsers();
    const found = users.find((u) => u.email === trimmedEmail && u.password === password);

    if (!found) {
      setError('Invalid email or password.');
      return;
    }

    onSuccess({ name: found.name, email: found.email });
  };

  const handleGenerateCode = (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const trimmedEmail = email.trim().toLowerCase();
    const users = getStoredUsers();
    const found = users.find((u) => u.email === trimmedEmail);

    if (!found) {
      setError('No account found with that email address.');
      return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCode(code);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError('');

    if (enteredCode.trim() !== generatedCode) {
      setError('The 6-digit code does not match. Please check and try again.');
      return;
    }

    if (newPassword.length < 4) {
      setError('New password must be at least 4 characters.');
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    const users = getStoredUsers().map((u) =>
      u.email === trimmedEmail ? { ...u, password: newPassword } : u
    );
    saveStoredUsers(users);

    setPassword('');
    setGeneratedCode('');
    setEnteredCode('');
    setNewPassword('');
    setMode('login');
    setInfo('Password updated! You can now sign in with your new password.');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 10 }}
          className={`relative w-full max-w-md rounded-3xl border p-6 shadow-2xl sm:p-8 ${
            isDark
              ? 'border-zinc-800 bg-[#14171c] text-zinc-100'
              : 'border-zinc-200 bg-white text-zinc-900'
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`absolute right-4 top-4 rounded-xl p-2 transition ${
              isDark ? 'text-zinc-400 hover:bg-zinc-800' : 'text-zinc-500 hover:bg-zinc-100'
            }`}
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="mb-6 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm">
              <span className="text-base font-bold">C</span>
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {mode === 'signup'
                  ? 'Create free account'
                  : mode === 'login'
                    ? 'Sign in to CLARA'
                    : 'Reset your password'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {mode === 'signup'
                  ? 'Start chatting with CLARA in seconds'
                  : mode === 'login'
                    ? 'Welcome back! Enter your credentials'
                    : 'Verify with a 6-digit code shown on screen'}
              </p>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g.: Alex Johnson"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                      isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                      isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                      isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-2.5 rounded-md p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
              >
                Create free account
              </button>

              <p
                style={{ fontFamily: "'Arial Black', 'Plus Jakarta Sans', sans-serif" }}
                className={`pt-1 text-center text-sm font-black ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-black text-emerald-600 underline decoration-2 underline-offset-2 hover:text-emerald-500 dark:text-emerald-400"
                >
                  Login here
                </button>
              </p>
            </form>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                      isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold">Password</label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    style={{ fontFamily: "'Arial Black', 'Plus Jakarta Sans', sans-serif" }}
                    className={`text-sm font-black underline decoration-2 underline-offset-2 transition ${
                      isDark
                        ? 'text-amber-300 hover:text-amber-200'
                        : 'text-blue-700 hover:text-blue-800'
                    }`}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                      isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-2.5 rounded-md p-0.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
              >
                Sign in
              </button>

              <p
                style={{ fontFamily: "'Arial Black', 'Plus Jakarta Sans', sans-serif" }}
                className={`pt-1 text-center text-sm font-black ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className="font-black text-emerald-600 underline decoration-2 underline-offset-2 hover:text-emerald-500 dark:text-emerald-400"
                >
                  Create free account
                </button>
              </p>
            </form>
          )}

          {mode === 'forgot' && (
            <div className="space-y-4">
              {!generatedCode ? (
                <form onSubmit={handleGenerateCode} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium">Account Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                          isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                        }`}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                  >
                    Generate 6-digit code
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-center">
                    <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      Your 6-digit verification code:
                    </p>
                    <p className="mt-1 font-mono text-2xl font-bold tracking-[0.25em] text-emerald-600 dark:text-emerald-400">
                      {generatedCode}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium">Enter 6-digit code</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={enteredCode}
                        onChange={(e) => setEnteredCode(e.target.value)}
                        placeholder="123456"
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 font-mono text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                          isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-medium">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                      <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Enter new password"
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/30 ${
                          isDark ? 'border-zinc-800 bg-zinc-900' : 'border-zinc-200 bg-zinc-50'
                        }`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                  >
                    Reset password &amp; continue
                  </button>
                </form>
              )}

              <p className={`text-center text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                Remembered your password?{' '}
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                >
                  Back to login
                </button>
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
