import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function CodeBlock({ code, language, isDark }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className={`my-3 overflow-hidden rounded-xl border ${
        isDark ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-zinc-900 text-zinc-100'
      }`}
    >
      <div className="flex items-center justify-between border-b border-zinc-800 px-3.5 py-2 text-xs text-zinc-400">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md px-2 py-1 text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-relaxed text-zinc-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function formatInline(text, isDark) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className={`rounded-md px-1.5 py-0.5 text-[13px] font-mono ${
            isDark ? 'bg-zinc-800 text-emerald-300' : 'bg-zinc-200/70 text-zinc-900'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      return (
        <a
          key={idx}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-emerald-600 underline decoration-emerald-600/40 underline-offset-2 hover:text-emerald-500"
        >
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

export default function MessageContent({ content, isDark }) {
  if (!content) return null;

  const text = Array.isArray(content)
    ? content.map((p) => (typeof p === 'string' ? p : p?.text || '')).filter(Boolean).join('\n')
    : typeof content === 'string'
      ? content
      : String(content ?? '');

  if (!text) return null;

  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[15px] leading-7">
      {segments.map((segment, index) => {
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const lines = segment.slice(3, -3).split('\n');
          const language = lines[0]?.trim() || '';
          const code = (language ? lines.slice(1) : lines).join('\n').trim();
          return <CodeBlock key={index} code={code} language={language} isDark={isDark} />;
        }

        const paragraphs = segment.split(/\n{2,}/).filter(Boolean);
        return paragraphs.map((para, pIdx) => {
          const lines = para.split('\n');
          const isList = lines.every((l) => /^\s*[-*•]\s+/.test(l) || /^\s*\d+\.\s+/.test(l));

          if (isList) {
            return (
              <ul key={`${index}-${pIdx}`} className="list-disc space-y-1.5 pl-5">
                {lines.map((line, lIdx) => (
                  <li key={lIdx}>{formatInline(line.replace(/^\s*(?:[-*•]|\d+\.)\s+/, ''), isDark)}</li>
                ))}
              </ul>
            );
          }

          return (
            <p key={`${index}-${pIdx}`} className="whitespace-pre-wrap">
              {formatInline(para, isDark)}
            </p>
          );
        });
      })}
    </div>
  );
}
