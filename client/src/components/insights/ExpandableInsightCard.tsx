import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Utensils,
  Wallet,
  Target,
  FileText,
  ShoppingBag,
  Sparkles,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  PlusCircle,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCurrency } from '@/context/CurrencyContext';
import type { FeedInsightItem } from '@/types/insightsTypes';

interface ExpandableInsightCardProps {
  item: FeedInsightItem;
  onNavigateTransactions?: (category: string) => void;
  onCreateBudget?: (category: string) => void;
  onAskAI?: (promptText: string) => void;
}

export function ExpandableInsightCard({
  item,
  onNavigateTransactions,
  onCreateBudget,
  onAskAI,
}: ExpandableInsightCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { format } = useCurrency();

  const getIcon = () => {
    switch (item.iconName) {
      case 'food':
        return <Utensils className="h-5 w-5 text-orange-500" />;
      case 'salary':
        return <Wallet className="h-5 w-5 text-emerald-500" />;
      case 'goal':
        return <Target className="h-5 w-5 text-purple-500" />;
      case 'bill':
        return <FileText className="h-5 w-5 text-amber-500" />;
      case 'shopping':
        return <ShoppingBag className="h-5 w-5 text-blue-500" />;
      default:
        return <Sparkles className="h-5 w-5 text-primary" />;
    }
  };

  const getBadgeStyle = () => {
    switch (item.type) {
      case 'WARNING':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30';
      case 'ACHIEVEMENT':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30';
      case 'REMINDER':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/30';
      case 'TREND':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30';
      default:
        return 'bg-primary/10 text-primary border-primary/30';
    }
  };

  const handleActionButton = (actionKey: string) => {
    if (actionKey === 'SHOW_TRANSACTIONS' && onNavigateTransactions) {
      onNavigateTransactions(item.category);
    } else if (actionKey === 'CREATE_BUDGET' && onCreateBudget) {
      onCreateBudget(item.category);
    } else if (actionKey === 'ASK_AI' && onAskAI) {
      onAskAI(`Tell me more about my ${item.category} spending: "${item.headline}"`);
    } else if (actionKey === 'MARK_PAID') {
      alert(`Bill "${item.headline}" marked as paid!`);
    }
  };

  return (
    <motion.div
      layout
      className="rounded-3xl bg-card border border-border/60 shadow-sm overflow-hidden hover:border-border transition-all"
    >
      {/* Collapsed Header Bar (Readable in 5 Seconds) */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 sm:p-5 flex items-center justify-between gap-4 cursor-pointer hover:bg-muted/30 transition-colors select-none"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="p-2.5 rounded-2xl bg-muted/60 shrink-0">
            {getIcon()}
          </div>

          <div className="space-y-0.5 min-w-0">
            <h4 className="text-sm font-extrabold text-foreground tracking-tight truncate">
              {item.headline}
            </h4>
            <div className="flex items-center gap-2 text-[11px] font-medium text-muted-foreground">
              <span>{item.timestamp}</span>
              <span>•</span>
              <span className="font-semibold text-foreground/80">{item.category}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Badge variant="outline" className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getBadgeStyle()}`}>
            {item.badgeText}
          </Badge>

          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Expanded Details Drawer */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-border/40 bg-muted/20 p-5 sm:p-6 space-y-5"
          >
            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-2xl bg-card border border-border/40">
                <span className="text-[10px] font-extrabold uppercase text-muted-foreground block">
                  This Period
                </span>
                <span className="text-sm font-extrabold text-foreground">
                  {format(item.thisPeriodAmount)}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-card border border-border/40">
                <span className="text-[10px] font-extrabold uppercase text-muted-foreground block">
                  Last Period
                </span>
                <span className="text-sm font-extrabold text-muted-foreground">
                  {format(item.lastPeriodAmount)}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-card border border-border/40">
                <span className="text-[10px] font-extrabold uppercase text-muted-foreground block">
                  Difference
                </span>
                <span className={`text-sm font-extrabold ${item.differenceAmount > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {item.differenceAmount > 0 ? '+' : ''}{format(item.differenceAmount)}
                </span>
              </div>

              {item.topMerchant && (
                <div className="p-3 rounded-2xl bg-card border border-border/40">
                  <span className="text-[10px] font-extrabold uppercase text-muted-foreground block">
                    Most Visits
                  </span>
                  <span className="text-sm font-extrabold text-foreground truncate block">
                    {item.topMerchant}
                  </span>
                </div>
              )}
            </div>

            {/* AI Insights & Predictions Callout */}
            <div className="space-y-2 p-4 rounded-2xl bg-primary/5 border border-primary/20">
              <div className="flex items-center gap-2 text-xs font-extrabold text-primary">
                <Sparkles className="h-4 w-4" />
                <span>AI Prediction & Coaching</span>
              </div>

              <p className="text-xs font-semibold text-foreground">
                <span className="text-muted-foreground font-medium">Prediction: </span>
                {item.prediction}
              </p>

              <p className="text-xs font-semibold text-primary">
                <span className="text-muted-foreground font-medium">Suggestion: </span>
                {item.suggestion}
              </p>
            </div>

            {/* Action Buttons */}
            {item.actionButtons && item.actionButtons.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {item.actionButtons.map((btn, idx) => (
                  <Button
                    key={idx}
                    variant={idx === 0 ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleActionButton(btn.actionKey)}
                    className="gap-1.5 rounded-xl text-xs font-bold h-9 px-3.5"
                  >
                    {btn.actionKey === 'SHOW_TRANSACTIONS' && <ArrowUpRight className="h-3.5 w-3.5" />}
                    {btn.actionKey === 'CREATE_BUDGET' && <PlusCircle className="h-3.5 w-3.5" />}
                    {btn.actionKey === 'ASK_AI' && <MessageSquare className="h-3.5 w-3.5" />}
                    {btn.actionKey === 'MARK_PAID' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                    <span>{btn.label}</span>
                  </Button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
