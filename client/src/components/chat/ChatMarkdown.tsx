import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Copy, Check } from 'lucide-react';
import 'katex/dist/katex.min.css';

interface ChatMarkdownProps {
  content: string;
}

interface CodeBlockProps {
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ inline, className, children }) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : '';
  const codeString = String(children).replace(/\n$/, '');

  if (inline) {
    return (
      <code className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-xs font-mono font-semibold border border-primary/20">
        {children}
      </code>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-xl border border-border/60 overflow-hidden bg-slate-950 dark:bg-slate-900 text-slate-100 shadow-sm group">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900 dark:bg-slate-950 border-b border-slate-800 text-[11px] font-mono text-slate-400">
        <span className="uppercase font-bold tracking-wider">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 hover:text-slate-100 transition-colors px-2 py-0.5 rounded hover:bg-slate-800"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-400 font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-xs font-mono leading-relaxed">
        <code>{codeString}</code>
      </pre>
    </div>
  );
};

export const ChatMarkdown: React.FC<ChatMarkdownProps> = ({ content }) => {
  if (!content) return null;

  return (
    <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed space-y-1">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          code: CodeBlock as any,
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-xl border border-border/60 shadow-sm bg-card">
              <table className="w-full text-left border-collapse text-xs">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-muted/80 border-b border-border/40 font-bold text-foreground">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="p-2.5 font-bold text-foreground border-r border-border/30 last:border-0 whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="p-2.5 border-r border-border/20 last:border-0 text-foreground/90 leading-normal">
              {children}
            </td>
          ),
          tr: ({ children }) => (
            <tr className="even:bg-muted/20 hover:bg-muted/40 transition-colors border-b border-border/30 last:border-0">
              {children}
            </tr>
          ),
          h1: ({ children }) => (
            <h1 className="text-lg font-extrabold tracking-tight mt-4 mb-2 text-foreground border-b border-border/30 pb-1">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-bold tracking-tight mt-3 mb-1.5 text-foreground">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-bold mt-2.5 mb-1 text-foreground">
              {children}
            </h3>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-inside space-y-1 my-2 pl-1 text-xs text-foreground/90">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside space-y-1 my-2 pl-1 text-xs text-foreground/90">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-xs leading-relaxed my-0.5">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-l-4 border-primary/70 bg-primary/5 pl-3 py-1.5 my-2 rounded-r-xl italic text-muted-foreground text-xs">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline font-semibold hover:text-primary/80 transition-colors"
            >
              {children}
            </a>
          ),
          p: ({ children }) => (
            <p className="my-1.5 leading-relaxed text-xs sm:text-sm">{children}</p>
          ),
          hr: () => <hr className="my-4 border-border/50" />
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
