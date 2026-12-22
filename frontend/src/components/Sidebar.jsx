import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquarePlus, MessageSquare, Trash2, PanelLeftClose } from 'lucide-react';

export default function Sidebar({
  isOpen,
  onClose,
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
  backendOnline,
  isDark,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Mobile backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-20 bg-black/30 backdrop-blur-xs lg:hidden"
          />

          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className={`fixed inset-y-0 left-0 z-30 flex w-72 flex-col border-r lg:static ${
              isDark
                ? 'border-zinc-800/80 bg-[#121417] text-zinc-100'
                : 'border-zinc-200/80 bg-[#f4f2ed] text-zinc-900'
            }`}
          >
            {/* Top header */}
            <div className="flex items-center justify-between px-4 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-sm shadow-emerald-600/20">
                  <span className="text-sm font-bold tracking-tight">C</span>
                </div>
                <div>
                  <span className="block text-sm font-bold tracking-wide">CLARA</span>
                  <span className={`block text-[10px] font-medium ${isDark ? 'text-emerald-400/80' : 'text-emerald-700/80'}`}>
                    AI Agent
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className={`rounded-lg p-1.5 transition lg:hidden ${
                  isDark ? 'hover:bg-zinc-800 text-zinc-400' : 'hover:bg-zinc-200/70 text-zinc-600'
                }`}
                aria-label="Close sidebar"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>

            {/* New chat button */}
            <div className="px-3 pb-3">
              <button
                type="button"
                onClick={onNewChat}
                className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${
                  isDark
                    ? 'border-zinc-800 bg-zinc-900/70 text-zinc-100 hover:border-emerald-600/50 hover:bg-zinc-800'
                    : 'border-zinc-200/90 bg-white text-zinc-800 shadow-2xs hover:border-emerald-600/40 hover:bg-zinc-50'
                }`}
              >
                <MessageSquarePlus className="h-4 w-4 text-emerald-600" />
                <span>New conversation</span>
              </button>
            </div>

            {/* Conversation list */}
            <div className="flex-1 overflow-y-auto px-3 py-2">
              <p
                className={`mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider ${
                  isDark ? 'text-zinc-500' : 'text-zinc-400'
                }`}
              >
                Recent Chats
              </p>
              <div className="space-y-1">
                {conversations.map((conv) => {
                  const isActive = conv.id === activeId;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => onSelect(conv.id)}
                      className={`group flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
                        isActive
                          ? isDark
                            ? 'bg-zinc-800/90 text-white font-medium'
                            : 'bg-white text-zinc-900 font-medium shadow-2xs'
                          : isDark
                            ? 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                            : 'text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <MessageSquare
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-emerald-600' : 'opacity-60'
                          }`}
                        />
                        <span className="truncate">{conv.title}</span>
                      </div>
                      {conversations.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(conv.id);
                          }}
                          className={`rounded-md p-1 opacity-0 transition group-hover:opacity-100 ${
                            isDark
                              ? 'hover:bg-zinc-700 text-zinc-400 hover:text-red-400'
                              : 'hover:bg-zinc-200 text-zinc-400 hover:text-red-600'
                          }`}
                          aria-label="Delete conversation"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Backend status footer */}
            <div
              className={`border-t px-4 py-3.5 text-xs ${
                isDark ? 'border-zinc-800/80 text-zinc-400' : 'border-zinc-200/80 text-zinc-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    backendOnline === true
                      ? 'bg-emerald-500'
                      : backendOnline === false
                        ? 'bg-amber-500'
                        : 'bg-zinc-400 animate-pulse'
                  }`}
                />
                <span>
                  {backendOnline === true
                    ? 'CLARA online'
                    : backendOnline === false
                      ? 'Backend offline (port 8000)'
                      : 'Connecting to CLARA...'}
                </span>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
