import { motion } from 'framer-motion';
import { Sparkles, CheckCircle2, AlertTriangle, AlertCircle, ArrowRight, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AIHeroData } from '@/types/insightsTypes';

interface AIHealthHeroProps {
  hero: AIHeroData;
  onViewHealthScore?: () => void;
}

export function AIHealthHero({ hero, onViewHealthScore }: AIHealthHeroProps) {
  if (!hero) return null;

  const getStatusBadge = () => {
    switch (hero.status) {
      case 'GOOD':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400',
          icon: <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />,
          label: "You're doing well",
        };
      case 'FAIR':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
          icon: <AlertCircle className="h-4 w-4 text-amber-500 shrink-0" />,
          label: "Fair progress",
        };
      case 'ATTENTION':
      default:
        return {
          bg: 'bg-destructive/10 border-destructive/30 text-destructive',
          icon: <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />,
          label: "Needs attention",
        };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-primary/10 via-card to-background border border-border/60 shadow-sm relative overflow-hidden group"
    >
      {/* Decorative ambient background glow */}
      <div className="absolute -right-12 -top-12 w-48 h-48 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700 pointer-events-none" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-4 max-w-3xl">
          {/* Top Greeting & Status Pill */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-extrabold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              {hero.greeting}
            </span>
            <button
              onClick={onViewHealthScore}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-all hover:scale-105 cursor-pointer ${statusBadge.bg}`}
            >
              {statusBadge.icon}
              <span>{statusBadge.label}</span>
            </button>
          </div>

          {/* Hero Headline */}
          <h1 className="text-2xl sm:text-4xl font-extrabold text-foreground tracking-tight leading-tight">
            {hero.statusHeadline}
          </h1>

          {/* Hero Subtext */}
          <p className="text-sm sm:text-base font-medium text-muted-foreground leading-relaxed">
            {hero.statusSubtext}
          </p>
        </div>

        {onViewHealthScore && (
          <Button
            onClick={onViewHealthScore}
            variant="outline"
            className="rounded-2xl font-bold border-border/80 bg-card hover:bg-primary/10 hover:border-primary/40 gap-2 text-xs h-11 px-5 shadow-sm transition-all shrink-0 self-start sm:self-center"
          >
            <Activity className="h-4 w-4 text-primary" />
            <span>Health Score</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </motion.div>
  );
}
