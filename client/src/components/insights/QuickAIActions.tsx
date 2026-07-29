import { motion } from 'framer-motion';
import { Camera, PlusCircle, Bot, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface QuickAIActionsProps {
  onScanReceipt: () => void;
  onVoiceExpense: () => void;
  onAskAI: () => void;
  onWeeklyReview: () => void;
}

export function QuickAIActions({
  onScanReceipt,
  onVoiceExpense,
  onAskAI,
  onWeeklyReview,
}: QuickAIActionsProps) {
  const actions = [
    {
      label: 'Scan Receipt',
      icon: <Camera className="h-4 w-4 text-emerald-500" />,
      bg: 'hover:bg-emerald-500/10 hover:border-emerald-500/30',
      onClick: onScanReceipt,
    },
    {
      label: 'Add Transaction',
      icon: <PlusCircle className="h-4 w-4 text-purple-500" />,
      bg: 'hover:bg-purple-500/10 hover:border-purple-500/30',
      onClick: onVoiceExpense,
    },
    {
      label: 'Ask AI Copilot',
      icon: <Bot className="h-4 w-4 text-primary" />,
      bg: 'hover:bg-primary/10 hover:border-primary/30',
      onClick: onAskAI,
    },
    {
      label: 'Generate Review',
      icon: <BarChart3 className="h-4 w-4 text-blue-500" />,
      bg: 'hover:bg-blue-500/10 hover:border-blue-500/30',
      onClick: onWeeklyReview,
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-extrabold text-foreground tracking-tight uppercase tracking-wider text-muted-foreground">
        ⚡ Quick AI Actions
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map((act, idx) => (
          <motion.div
            key={idx}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              variant="outline"
              onClick={act.onClick}
              className={`w-full h-12 rounded-2xl border-border/60 bg-card justify-start px-4 gap-3 font-bold text-xs shadow-sm transition-all ${act.bg}`}
            >
              <div className="p-1.5 rounded-xl bg-muted shrink-0">
                {act.icon}
              </div>
              <span className="truncate">{act.label}</span>
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
