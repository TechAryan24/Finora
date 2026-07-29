import React from 'react';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';

interface ChartItem {
  name: string;
  value: number;
  color?: string;
}

interface ChatInlineChartProps {
  title?: string;
  items: ChartItem[];
  type?: 'bar' | 'pie';
}

const DEFAULT_COLORS = ['#8b5cf6', '#ec4899', '#3b82f6', '#10b981', '#f59e0b', '#6366f1'];

export const ChatInlineChart: React.FC<ChatInlineChartProps> = ({ title, items }) => {
  if (!items || items.length === 0) return null;

  const maxValue = Math.max(...items.map(i => i.value), 1);

  return (
    <Card className="mt-3 p-3 bg-background/60 border border-border/50 rounded-xl space-y-2.5">
      {title && (
        <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-primary" /> {title}
        </p>
      )}

      <div className="space-y-2">
        {items.map((item, idx) => {
          const percentage = Math.min(100, Math.round((item.value / maxValue) * 100));
          const color = item.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length];

          return (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-muted-foreground truncate max-w-[150px]">{item.name}</span>
                <span className="text-foreground">{item.value.toLocaleString()}</span>
              </div>
              <div className="h-2.5 w-full bg-muted/60 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
