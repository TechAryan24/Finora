import React from 'react';
import { Card, CardTitle } from '@/components/ui/card';
import { Lightbulb, ChevronRight } from 'lucide-react';

interface SuggestedPromptsProps {
  onSelectPrompt: (promptText: string) => void;
}

const SUGGESTED_PROMPTS = [
  "How much did I spend this month?",
  "Compare this month vs last month.",
  "Why did my Health Score change?",
  "Show Amazon & DMart spend."
];

export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({ onSelectPrompt }) => {
  return (
    <Card className="shadow-sm border-border/60 rounded-2xl bg-card shrink-0 p-3 space-y-2">
      <CardTitle className="text-xs font-bold text-foreground flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Lightbulb className="h-3.5 w-3.5 text-amber-500" /> Suggested Prompts
        </span>
        <span className="text-[10px] text-muted-foreground font-medium">Click to query</span>
      </CardTitle>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {SUGGESTED_PROMPTS.map((q, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(q)}
            className="w-full text-left py-1.5 px-2.5 rounded-xl border border-border/50 bg-muted/20 hover:bg-primary/5 hover:border-primary/30 transition-all text-[11px] font-semibold text-foreground flex items-center justify-between group"
          >
            <span className="truncate">{q}</span>
            <ChevronRight className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors shrink-0 ml-1" />
          </button>
        ))}
      </div>
    </Card>
  );
};
