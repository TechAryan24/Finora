import React, { useState } from 'react';
import { User, ThumbsUp, ThumbsDown, Copy, Check, Loader2 } from 'lucide-react';
import { ChatMarkdown } from './ChatMarkdown';
import { ChatInlineChart } from './ChatInlineChart';
import { Button } from '@/components/ui/button';
import { CopilotService } from '@/services/copilotService';

interface ChatMessageItemProps {
  msg: {
    id: string | number;
    sender: 'user' | 'copilot';
    text: string;
    time: string;
    insights?: string[];
    toolCalls?: string[];
    feedback?: number;
    chartData?: {
      title: string;
      items: Array<{ name: string; value: number }>;
    };
  };
  isStreaming?: boolean;
  statusText?: string | null;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ msg, isStreaming, statusText }) => {
  const [copied, setCopied] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState<number | undefined>(msg.feedback);

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFeedback = async (value: number) => {
    if (typeof msg.id === 'string' && msg.id.length > 10) {
      setCurrentFeedback(value);
      await CopilotService.sendFeedback(msg.id, value);
    }
  };

  // If copilot message is currently computing/streaming and text is empty
  const isLoadingPlaceholder = msg.sender === 'copilot' && !msg.text.trim() && isStreaming;

  return (
    <div className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
      {msg.sender === 'copilot' && (
        <div className={`p-1 rounded-xl bg-purple-500/10 text-primary shrink-0 h-9 w-9 flex items-center justify-center border border-purple-500/20 overflow-hidden ${isLoadingPlaceholder ? 'animate-pulse' : ''}`}>
          {isLoadingPlaceholder ? (
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          ) : (
            <img src="/chatbot-avatar.png" alt="Finora AI Chatbot" className="h-7 w-7 object-contain drop-shadow-sm" />
          )}
        </div>
      )}

      <div className={`space-y-2 max-w-[92%] sm:max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
        <div className={`p-3.5 sm:p-4 rounded-2xl text-sm leading-relaxed ${
          msg.sender === 'user'
            ? 'bg-primary text-primary-foreground font-semibold rounded-tr-none shadow-sm'
            : 'bg-muted/40 border border-border/50 text-foreground font-medium rounded-tl-none shadow-sm'
        }`}>
          {msg.sender === 'copilot' ? (
            isLoadingPlaceholder ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground py-0.5">
                <span className="h-2 w-2 bg-primary rounded-full animate-ping shrink-0" />
                <span>{statusText || "Finora Copilot is computing response..."}</span>
              </div>
            ) : (
              <div>
                <ChatMarkdown content={msg.text} />
                {isStreaming && (
                  <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1 align-middle" />
                )}
              </div>
            )
          ) : (
            <p className="whitespace-pre-wrap">{msg.text}</p>
          )}

          {/* Inline Financial Chart */}
          {msg.chartData && (
            <ChatInlineChart title={msg.chartData.title} items={msg.chartData.items} />
          )}
        </div>

        {/* Timestamp & Action Controls (Hidden during loading placeholder state) */}
        {!isLoadingPlaceholder && (
          <div className={`flex items-center gap-2 text-[10px] font-semibold text-muted-foreground px-1 ${msg.sender === 'user' ? 'justify-end' : 'justify-between'}`}>
            <span>{msg.time}</span>

            {msg.sender === 'copilot' && !isStreaming && (
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 rounded-md hover:bg-muted text-muted-foreground"
                  onClick={handleCopy}
                  title="Copy response"
                >
                  {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-6 w-6 rounded-md hover:bg-muted ${currentFeedback === 1 ? 'text-emerald-500' : 'text-muted-foreground'}`}
                  onClick={() => handleFeedback(1)}
                  title="Good response"
                >
                  <ThumbsUp className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-6 w-6 rounded-md hover:bg-muted ${currentFeedback === -1 ? 'text-rose-500' : 'text-muted-foreground'}`}
                  onClick={() => handleFeedback(-1)}
                  title="Bad response"
                >
                  <ThumbsDown className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {msg.sender === 'user' && (
        <div className="p-2 rounded-xl bg-muted text-foreground shrink-0 h-9 w-9 flex items-center justify-center font-bold text-xs border border-border/40">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
};
