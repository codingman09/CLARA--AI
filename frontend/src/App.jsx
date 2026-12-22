import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  PanelLeftOpen,
  Sun,
  Moon,
  Sparkles,
  Copy,
  Check,
  AlertCircle,
  Compass,
  Code2,
  FileText,
  Lightbulb,
  Mic,
  MicOff,
  ImagePlus,
  Paperclip,
  X,
  File as FileIcon,
  LogOut,
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import MessageContent from './components/MessageContent';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';

const STARTER_PROMPTS = [
  {
    icon: Compass,
    title: 'Search & summarize',
    prompt: 'What are the latest breakthroughs in AI agents this year?',
    accentLight: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    accentDark: 'bg-emerald-950/60 text-emerald-400 border-emerald-800/50',
  },
  {
    icon: Code2,
    title: 'Explain a concept',
    prompt: 'Explain how LangGraph state machines work in simple terms.',
    accentLight: 'bg-teal-50 text-teal-700 border-teal-200/70',
    accentDark: 'bg-teal-950/60 text-teal-400 border-teal-800/50',
  },
  {
    icon: FileText,
    title: 'Draft & refine',
    prompt: 'Help me write a concise summary for my software engineering resume.',
    accentLight: 'bg-amber-50 text-amber-700 border-amber-200/70',
    accentDark: 'bg-amber-950/60 text-amber-400 border-amber-800/50',
  },
  {
    icon: Lightbulb,
    title: 'Brainstorm ideas',
    prompt: 'Give me 3 practical full-stack project ideas using React and Node.js.',
    accentLight: 'bg-sky-50 text-sky-700 border-sky-200/70',
    accentDark: 'bg-sky-950/60 text-sky-400 border-sky-800/50',
  },
];

const createNewConversation = () => ({
  id: crypto.randomUUID(),
  title: 'New conversation',
  messages: [],
});

export default function App() {
  const [conversations, setConversations] = useState(() => {
    try {
      const saved = localStorage.getItem('chat_conversations');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [createNewConversation()];
  });

  const [activeId, setActiveId] = useState(() => conversations[0]?.id);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isDark, setIsDark] = useState(false);
  const [backendOnline, setBackendOnline] = useState(null);
  const [copiedMsgId, setCopiedMsgId] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('clara_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });
  const [profileOpen, setProfileOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const photoInputRef = useRef(null);
  const fileInputRef = useRef(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || conversations[0];

  useEffect(() => {
    try {
      localStorage.setItem('chat_conversations', JSON.stringify(conversations));
    } catch {
      // ignore storage errors
    }
  }, [conversations]);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('/health');
        setBackendOnline(res.ok);
      } catch {
        setBackendOnline(false);
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages, isLoading]);

  const adjustTextareaHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Voice input is not supported in this browser. Try Chrome or Edge.');
      return;
    }

    setError(null);
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;

    const baseText = input.trim() ? `${input.trim()} ` : '';

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(baseText + transcript);
      requestAnimationFrame(adjustTextareaHeight);
    };

    recognition.onerror = (event) => {
      if (event.error !== 'aborted') {
        setError(`Voice input error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleNewChat = () => {
    const fresh = createNewConversation();
    setConversations((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setError(null);
    setInput('');
  };

  const handleDeleteChat = (id) => {
    setConversations((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (id === activeId && filtered.length > 0) {
        setActiveId(filtered[0].id);
      }
      return filtered.length > 0 ? filtered : [createNewConversation()];
    });
  };

  const handleCopyMessage = async (id, text) => {
    await navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 1800);
  };

  const handleFilesSelected = (e, kind) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const isImage = kind === 'photo' || file.type.startsWith('image/');
      const id = crypto.randomUUID();
      if (isImage) {
        const reader = new FileReader();
        reader.onload = () => {
          setAttachments((prev) => [
            ...prev,
            {
              id,
              name: file.name,
              size: file.size,
              type: file.type,
              isImage: true,
              previewUrl: reader.result,
            },
          ]);
        };
        reader.readAsDataURL(file);
      } else {
        const isTextLike =
          file.type.startsWith('text/') ||
          /\.(txt|csv|json|md|js|jsx|ts|tsx|py|html|css|xml|log)$/i.test(file.name);

        if (isTextLike && file.size <= 512 * 1024) {
          const reader = new FileReader();
          reader.onload = () => {
            setAttachments((prev) => [
              ...prev,
              {
                id,
                name: file.name,
                size: file.size,
                type: file.type,
                isImage: false,
                textContent: String(reader.result || '').slice(0, 50000),
              },
            ]);
          };
          reader.readAsText(file);
        } else {
          setAttachments((prev) => [
            ...prev,
            {
              id,
              name: file.name,
              size: file.size,
              type: file.type,
              isImage: false,
            },
          ]);
        }
      }
    });

    e.target.value = '';
  };

  const removeAttachment = (id) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const sendMessage = async (textOverride) => {
    const queryText = (textOverride ?? input).trim();
    if ((!queryText && attachments.length === 0) || isLoading) return;

    setError(null);
    setInput('');
    const currentAttachments = [...attachments];
    setAttachments([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user',
      content: queryText || 'Attached files:',
      attachments: currentAttachments,
    };

    const targetId = activeConversation.id;

    setConversations((prev) =>
      prev.map((conv) => {
        if (conv.id !== targetId) return conv;
        const isFirst = conv.messages.length === 0;
        return {
          ...conv,
          title: isFirst
            ? (queryText || currentAttachments[0]?.name || 'New conversation').slice(0, 36) +
              ((queryText || '').length > 36 ? '...' : '')
            : conv.title,
          messages: [...conv.messages, userMsg],
        };
      })
    );

    setIsLoading(true);

    try {
      const attachmentNote =
        currentAttachments.length > 0
          ? `\n\n[Attached: ${currentAttachments.map((a) => a.name).join(', ')}]`
          : '';

      const res = await fetch('/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `${queryText}${attachmentNote}`.trim(),
          attachments: currentAttachments.map(({ name, type, size, isImage, previewUrl, textContent }) => ({
            name,
            type,
            size,
            isImage,
            dataUrl: isImage ? previewUrl : undefined,
            textContent,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response from the agent.');
      }

      const assistantMsg = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.response || 'No response received.',
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === targetId
            ? { ...conv, messages: [...conv.messages, assistantMsg] }
            : conv
        )
      );
      setBackendOnline(true);
    } catch (err) {
      setError(err.message || 'Could not reach the backend server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('clara_current_user', JSON.stringify(user));
    setAuthModal({ open: false, mode: 'login' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('clara_current_user');
  };

  if (!currentUser) {
    return (
      <>
        <LandingPage
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        />
        <AuthModal
          key={authModal.mode}
          isOpen={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onSuccess={handleAuthSuccess}
          isDark={isDark}
        />
      </>
    );
  }

  return (
    <div
      className={`relative flex h-dvh w-full overflow-hidden transition-colors duration-200 ${
        isDark
          ? 'bg-[#0b0e11] text-zinc-100 bg-dot-dark'
          : 'bg-[#f6f5f0] text-zinc-900 bg-dot-light'
      }`}
    >
      {/* Subtle ambient color orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className={`absolute -top-32 right-1/4 h-96 w-96 rounded-full blur-3xl ${
            isDark ? 'bg-emerald-500/10' : 'bg-emerald-400/15'
          }`}
        />
        <div
          className={`absolute -bottom-32 left-1/3 h-96 w-96 rounded-full blur-3xl ${
            isDark ? 'bg-teal-500/10' : 'bg-amber-300/20'
          }`}
        />
      </div>
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeId={activeConversation.id}
        onSelect={(id) => {
          setActiveId(id);
          setError(null);
        }}
        onNewChat={handleNewChat}
        onDelete={handleDeleteChat}
        backendOnline={backendOnline}
        isDark={isDark}
      />

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header
          className={`flex h-14 shrink-0 items-center justify-between border-b px-4 sm:px-6 ${
            isDark ? 'border-zinc-800/80 bg-[#0f1114]/80' : 'border-zinc-200/70 bg-[#faf9f6]/80'
          } backdrop-blur-md`}
        >
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className={`rounded-lg p-2 transition ${
                  isDark ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-200/70 text-zinc-600'
                }`}
                aria-label="Open sidebar"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
            <h1 className="truncate text-sm font-semibold tracking-tight">
              {activeConversation.title}
            </h1>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className={`rounded-lg p-2 transition ${
                isDark
                  ? 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100'
                  : 'hover:bg-zinc-200/70 text-zinc-600 hover:text-zinc-900'
              }`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setProfileOpen((p) => !p)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:opacity-90"
              title={`${currentUser.name} (${currentUser.email})`}
              aria-label="Open account profile"
            >
              {(currentUser.name || currentUser.email || 'U').trim().slice(0, 2).toUpperCase()}
            </button>

            {profileOpen && (
              <div
                className={`absolute right-0 top-12 z-40 w-64 rounded-2xl border p-4 shadow-xl ${
                  isDark
                    ? 'border-zinc-800 bg-[#14171c] text-zinc-100'
                    : 'border-zinc-200 bg-white text-zinc-900'
                }`}
              >
                <div className="flex items-center gap-3 border-b pb-3 border-zinc-200/70 dark:border-zinc-800">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 text-sm font-bold uppercase text-white">
                    {(currentUser.name || currentUser.email || 'U').trim().slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{currentUser.name}</p>
                    <p className={`truncate text-xs ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      {currentUser.email}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    handleLogout();
                  }}
                  className={`mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    isDark
                      ? 'text-red-400 hover:bg-zinc-800'
                      : 'text-red-600 hover:bg-red-50'
                  }`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Messages Container */}
        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-3xl">
            {activeConversation.messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col items-center justify-center py-12 text-center sm:py-20"
              >
                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-700 text-white shadow-lg shadow-emerald-600/25">
                  <Sparkles className="h-7 w-7" />
                </div>
                <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold tracking-wider text-emerald-700 dark:text-emerald-400">
                  CLARA AI
                </div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Hello, I&apos;m CLARA. How can I help?
                </h2>
                <p
                  className={`mt-2 max-w-md text-sm leading-relaxed ${
                    isDark ? 'text-zinc-400' : 'text-zinc-600'
                  }`}
                >
                  Ask CLARA anything. I can search the web, fetch pages, and reason through your questions.
                </p>

                <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                  {STARTER_PROMPTS.map((item, idx) => {
                    const Icon = item.icon;
                    const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('clara_current_user', JSON.stringify(user));
    setAuthModal({ open: false, mode: 'login' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('clara_current_user');
  };

  if (!currentUser) {
    return (
      <>
        <LandingPage
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        />
        <AuthModal
          key={authModal.mode}
          isOpen={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onSuccess={handleAuthSuccess}
          isDark={isDark}
        />
      </>
    );
  }

  return (
                      <motion.button
                        key={idx}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.99 }}
                        type="button"
                        onClick={() => sendMessage(item.prompt)}
                        className={`flex items-start gap-3 rounded-2xl border p-4 text-left backdrop-blur-sm transition ${
                          isDark
                            ? 'border-zinc-800/90 bg-zinc-900/70 hover:border-emerald-500/50 hover:bg-zinc-900'
                            : 'border-zinc-200/90 bg-white/85 hover:border-emerald-500/40 hover:bg-white hover:shadow-md hover:shadow-emerald-900/5'
                        }`}
                      >
                        <div
                          className={`mt-0.5 rounded-xl border p-2.5 ${
                            isDark ? item.accentDark : item.accentLight
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{item.title}</div>
                          <div
                            className={`mt-0.5 text-xs leading-relaxed ${
                              isDark ? 'text-zinc-400' : 'text-zinc-500'
                            }`}
                          >
                            {item.prompt}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <div className="space-y-6 pb-4">
                <AnimatePresence initial={false}>
                  {activeConversation.messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    const handleAuthSuccess = (user) => {
    setCurrentUser(user);
    localStorage.setItem('clara_current_user', JSON.stringify(user));
    setAuthModal({ open: false, mode: 'login' });
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('clara_current_user');
  };

  if (!currentUser) {
    return (
      <>
        <LandingPage
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
          onOpenAuth={(mode) => setAuthModal({ open: true, mode })}
        />
        <AuthModal
          key={authModal.mode}
          isOpen={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
          onSuccess={handleAuthSuccess}
          isDark={isDark}
        />
      </>
    );
  }

  return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                        className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {isUser ? (
                          <div className="max-w-[82%] rounded-2xl rounded-br-sm bg-gradient-to-br from-emerald-600 to-teal-700 px-4 py-3 text-[15px] leading-relaxed text-white shadow-sm shadow-emerald-900/10">
                            {msg.attachments?.length > 0 && (
                              <div className="mb-2 flex flex-wrap gap-2">
                                {msg.attachments.map((att) =>
                                  att.isImage ? (
                                    <img
                                      key={att.id}
                                      src={att.previewUrl}
                                      alt={att.name}
                                      className="max-h-44 rounded-xl border border-white/20 object-cover"
                                    />
                                  ) : (
                                    <div
                                      key={att.id}
                                      className="flex items-center gap-1.5 rounded-lg bg-black/20 px-2.5 py-1.5 text-xs text-white/95"
                                    >
                                      <FileIcon className="h-3.5 w-3.5 shrink-0" />
                                      <span className="max-w-[160px] truncate">{att.name}</span>
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                          </div>
                        ) : (
                          <div className="group flex max-w-[90%] items-start gap-3.5 sm:max-w-[85%]">
                            <div
                              className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                                isDark
                                  ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 shadow-2xs'
                              }`}
                            >
                              C
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="mb-1 text-[11px] font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
                                CLARA
                              </div>
                              <div
                                className={`rounded-2xl rounded-tl-sm border px-4 py-3 ${
                                  isDark
                                    ? 'border-zinc-800/90 bg-zinc-900/60 text-zinc-100'
                                    : 'border-zinc-200/80 bg-white text-zinc-800 shadow-2xs'
                                }`}
                              >
                                <MessageContent content={msg.content} isDark={isDark} />
                              </div>
                              <div className="mt-1.5 flex items-center gap-2 opacity-0 transition group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={() => handleCopyMessage(msg.id, msg.content)}
                                  className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs transition ${
                                    isDark
                                      ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                                      : 'text-zinc-500 hover:bg-zinc-200/60 hover:text-zinc-800'
                                  }`}
                                >
                                  {copiedMsgId === msg.id ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Typing indicator */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-3.5"
                  >
                    <div
                      className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-xs font-bold ${
                        isDark
                          ? 'border-emerald-500/30 bg-emerald-950/60 text-emerald-400'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 shadow-2xs'
                      }`}
                    >
                      C
                    </div>
                    <div
                      className={`flex items-center gap-1.5 rounded-2xl rounded-tl-sm border px-4 py-3.5 ${
                        isDark
                          ? 'border-zinc-800/90 bg-zinc-900/60'
                          : 'border-zinc-200/80 bg-white shadow-2xs'
                      }`}
                    >
                      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500" />
                    </div>
                  </motion.div>
                )}

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </main>

        {/* Input Composer */}
        <footer className="shrink-0 px-4 pb-5 pt-2 sm:px-6">
          <div className="mx-auto max-w-3xl">
            {/* Hidden file inputs */}
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFilesSelected(e, 'photo')}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,.csv,.json,image/*"
              onChange={(e) => handleFilesSelected(e, 'file')}
              className="hidden"
            />

            {/* Attachment previews */}
            {attachments.length > 0 && (
              <div className="mb-2 flex flex-wrap gap-2">
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    className={`relative flex items-center gap-2 rounded-xl border p-1.5 pr-7 text-xs ${
                      isDark
                        ? 'border-zinc-800 bg-zinc-900 text-zinc-200'
                        : 'border-zinc-200 bg-white text-zinc-700 shadow-2xs'
                    }`}
                  >
                    {att.isImage ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                        <FileIcon className="h-4 w-4" />
                      </div>
                    )}
                    <div className="max-w-[140px]">
                      <div className="truncate font-medium">{att.name}</div>
                      <div className="text-[10px] text-zinc-400">
                        {(att.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(att.id)}
                      className="absolute right-1.5 top-1.5 rounded-full p-0.5 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                      aria-label="Remove attachment"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div
              className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-2 transition-all focus-within:ring-4 focus-within:ring-emerald-600/15 ${
                isDark
                  ? 'border-zinc-700/80 bg-[#181b20] shadow-lg'
                  : 'border-[#3b2a22]/20 bg-white shadow-lg shadow-[#3b2a22]/5 focus-within:border-emerald-600'
              }`}
            >
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                disabled={isLoading}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                  isDark
                    ? 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-emerald-400'
                    : 'bg-[#f5efe6] text-[#4a352b] hover:bg-emerald-50 hover:text-emerald-700'
                }`}
                aria-label="Attach photo"
                title="Attach photo"
              >
                <ImagePlus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                  isDark
                    ? 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-emerald-400'
                    : 'bg-[#f5efe6] text-[#4a352b] hover:bg-emerald-50 hover:text-emerald-700'
                }`}
                aria-label="Attach file"
                title="Attach file (PDF, PPT, Docs, etc.)"
              >
                <Paperclip className="h-4 w-4" />
              </button>
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  adjustTextareaHeight();
                }}
                onKeyDown={handleKeyDown}
                placeholder={isListening ? 'Listening... speak now' : 'Ask CLARA anything...'}
                className={`max-h-40 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-[15px] font-medium leading-6 outline-none ${
                  isDark
                    ? 'text-zinc-100 placeholder:text-zinc-400'
                    : 'text-[#2c1f18] placeholder:text-[#8c7668]'
                }`}
              />
              <button
                type="button"
                onClick={toggleVoiceInput}
                disabled={isLoading}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
                  isListening
                    ? 'animate-pulse bg-red-500 text-white hover:bg-red-600'
                    : isDark
                      ? 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 hover:text-white'
                      : 'bg-[#f5efe6] text-[#4a352b] hover:bg-zinc-200/70 hover:text-[#2c1f18]'
                }`}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                title={isListening ? 'Stop listening' : 'Speak to type'}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={(!input.trim() && attachments.length === 0) || isLoading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
