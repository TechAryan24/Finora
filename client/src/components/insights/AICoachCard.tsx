import { motion } from 'framer-motion';
import { Bot, Sparkles, MessageSquare, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AICoachData } from '@/types/insightsTypes';

interface AICoachCardProps {
  coach: AICoachData;
  onAskAI: (promptText?: string) => void;
}

export function AICoachCard({ coach, onAskAI }: AICoachCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="p-6 rounded-3xl bg-gradient-to-br from-card via-card to-primary/5 border border-primary/20 shadow-md space-y-4 relative overflow-hidden group"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-primary/10 text-primary shrink-0 group-hover:scale-105 transition-transform">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-base font-extrabold text-foreground tracking-tight flex items-center gap-2">
              <span>🤖 AI Coach</span>
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </h4>
            <p className="text-xs font-medium text-muted-foreground">
              Personalized guidance derived from your transaction history
            </p>
          </div>
        </div>
      </div>

      <p className="text-sm font-medium leading-relaxed text-foreground bg-muted/30 p-4 rounded-2xl border border-border/40">
        "{coach.insightText}"
      </p>

      {/* Suggested Prompts */}
      <div className="space-y-2 pt-1">
        <span className="text-[11px] font-extrabold uppercase text-muted-foreground block tracking-wider">
          Suggested Questions for AI Copilot
        </span>

        <div className="flex flex-wrap gap-2">
          {coach.suggestedPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onAskAI(prompt)}
              className="px-3 py-1.5 rounded-xl bg-card hover:bg-primary/10 border border-border/60 hover:border-primary/40 text-xs font-bold text-foreground hover:text-primary transition-all flex items-center gap-1.5 shadow-sm"
            >
              <MessageSquare className="h-3 w-3 text-primary" />
              <span>{prompt}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom CTA Button */}
      <div className="pt-2 flex justify-end">
        <Button
          onClick={() => onAskAI()}
          className="rounded-xl font-bold bg-primary text-primary-foreground gap-2 text-xs h-10 px-5 shadow-sm hover:shadow-md transition-all"
        >
          <span>Chat with AI Copilot</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
