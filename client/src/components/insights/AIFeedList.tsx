import { motion } from 'framer-motion';
import { ExpandableInsightCard } from './ExpandableInsightCard';
import type { FeedInsightItem } from '@/types/insightsTypes';

interface AIFeedListProps {
  feedItems: FeedInsightItem[];
  onNavigateTransactions?: (category: string) => void;
  onCreateBudget?: (category: string) => void;
  onAskAI?: (promptText: string) => void;
}

export function AIFeedList({
  feedItems,
  onNavigateTransactions,
  onCreateBudget,
  onAskAI,
}: AIFeedListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-foreground tracking-tight flex items-center gap-2">
          <span>⚡ Live AI Financial Feed</span>
          <span className="text-xs font-bold text-muted-foreground px-2 py-0.5 rounded-full bg-muted">
            {feedItems.length} updates
          </span>
        </h3>
        <span className="text-xs font-semibold text-muted-foreground">
          Click any card to expand details
        </span>
      </div>

      <motion.div className="space-y-3">
        {feedItems.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
          >
            <ExpandableInsightCard
              item={item}
              onNavigateTransactions={onNavigateTransactions}
              onCreateBudget={onCreateBudget}
              onAskAI={onAskAI}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
