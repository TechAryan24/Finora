import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown,
  Minus, ShieldCheck, ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useCurrency } from '@/context/CurrencyContext';
import { type ReportSummary, type HealthScoreResponse } from '@/services/reportService';
import { Link } from 'react-router-dom';

interface KpiCardsProps {
  data: ReportSummary;
  healthScoreData?: HealthScoreResponse | null;
}

function TrendBadge({ pct, inverse = false, hasPrevData = true }: { pct: number; inverse?: boolean; hasPrevData?: boolean }) {
  if (!hasPrevData) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
        No prev data
      </span>
    );
  }

  const isGood = inverse ? pct < 0 : pct > 0;
  const isNeutral = pct === 0;

  if (isNeutral) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
        <Minus className="h-3 w-3" /> 0%
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${
      isGood ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-500'
    }`}>
      {pct > 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
      {Math.abs(pct)}% vs prev
    </span>
  );
}

export default function KpiCards({ data, healthScoreData }: KpiCardsProps) {
  const { format: fmt } = useCurrency();

  // Use real AI Health Score if available, otherwise estimate
  const healthScore = healthScoreData?.score ?? Math.min(
    98,
    Math.max(
      60,
      70 + (data.savingsRate > 0 ? Math.min(20, Math.round(data.savingsRate * 0.5)) : -10) + (data.netCashFlow > 0 ? 8 : -10)
    )
  );

  const getScoreStatus = (score: number) => {
    if (healthScoreData?.rating) {
      const r = healthScoreData.rating;
      if (r === 'Excellent' || r === 'Healthy') return { label: r, color: 'text-emerald-600 bg-emerald-500/10' };
      if (r === 'Good') return { label: r, color: 'text-blue-600 bg-blue-500/10' };
      if (r === 'Fair' || r === 'Stable') return { label: r, color: 'text-amber-600 bg-amber-500/10' };
      return { label: r, color: 'text-red-600 bg-red-500/10' };
    }
    if (score >= 85) return { label: 'Excellent', color: 'text-emerald-600 bg-emerald-500/10' };
    if (score >= 75) return { label: 'Good', color: 'text-blue-600 bg-blue-500/10' };
    if (score >= 65) return { label: 'Fair', color: 'text-amber-600 bg-amber-500/10' };
    return { label: 'Needs Attention', color: 'text-red-600 bg-red-500/10' };
  };

  const status = getScoreStatus(healthScore);

  const cards = [
    {
      id: 'health-score',
      label: 'Financial Health Score',
      value: `${healthScore}/100`,
      icon: ShieldCheck,
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-500',
      badge: (
        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${status.color}`}>
          {status.label}
        </span>
      ),
      sub: healthScoreData?.grade ? `Grade ${healthScoreData.grade} · Calculated by AI` : 'Calculated by AI Intelligence',
      cta: { text: 'View Details', link: '/health-score' },
      highlight: true,
    },
    {
      id: 'net-cash-flow',
      label: 'Net Cash Flow / Savings',
      value: fmt(data.netCashFlow),
      icon: data.netCashFlow >= 0 ? TrendingUp : TrendingDown,
      iconBg: data.netCashFlow >= 0 ? 'bg-primary/10' : 'bg-red-500/10',
      iconColor: data.netCashFlow >= 0 ? 'text-primary' : 'text-red-500',
      badge: <TrendBadge pct={data.comparison.netChange} hasPrevData={data.comparison?.hasPrevData} />,
      sub: `${data.savingsRate >= 0 ? data.savingsRate : 0}% savings rate`,
      valueColor: data.netCashFlow >= 0 ? 'text-emerald-600' : 'text-red-500',
    },
    {
      id: 'total-income',
      label: 'Total Income',
      value: fmt(data.totalIncome),
      icon: ArrowUpRight,
      iconBg: 'bg-emerald-500/10',
      iconColor: 'text-emerald-500',
      badge: <TrendBadge pct={data.comparison.incomeChange} hasPrevData={data.comparison?.hasPrevData} />,
      sub: `Total inflows for period`,
    },
    {
      id: 'total-expenses',
      label: 'Total Expenses',
      value: fmt(data.totalExpenses),
      icon: ArrowDownRight,
      iconBg: 'bg-red-500/10',
      iconColor: 'text-red-500',
      badge: <TrendBadge pct={data.comparison.expenseChange} inverse hasPrevData={data.comparison?.hasPrevData} />,
      sub: `Avg ${fmt(data.avgDailySpend)} / day`,
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05, type: 'spring', stiffness: 280, damping: 22 }}
        >
          <Card className={`hover:shadow-lg hover:-translate-y-1 transition-all duration-300 rounded-2xl border-border/50 group h-full flex flex-col justify-between ${card.highlight ? 'border-primary/30 bg-primary/5' : ''}`}>
            <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2 rounded-xl ${card.iconBg} group-hover:scale-110 transition-transform`}>
                    <card.icon className={`h-5 w-5 ${card.iconColor}`} />
                  </div>
                  {card.badge}
                </div>
                <p className="text-xs font-extrabold text-muted-foreground uppercase tracking-wide mb-1">
                  {card.label}
                </p>
                <p className={`text-2xl font-extrabold tracking-tight mb-1 ${card.valueColor || 'text-foreground'}`}>
                  {card.value}
                </p>
                <p className="text-xs text-muted-foreground font-medium truncate">{card.sub}</p>
              </div>

              {card.cta && (
                <div className="pt-2 border-t border-border/30">
                  <Link
                    to={card.cta.link}
                    className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                  >
                    {card.cta.text}
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
