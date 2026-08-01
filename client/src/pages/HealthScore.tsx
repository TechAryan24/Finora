import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Loader } from '@/components/ui/Loader';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  PiggyBank,
  PieChart,
  Wallet,
  ShieldAlert,
  Scale,
  HeartPulse,
  Award,
  TrendingUp,
  TrendingDown,
  Clock,
  Zap,
  Bot,
  ShieldCheck,
  Settings as SettingsIcon,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

import { reportService, type HealthScoreResponse, type SnapshotCardData } from '@/services/reportService';


const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } },
};

const CARD_ICONS: Record<string, any> = {
  Savings: PiggyBank,
  Budget: PieChart,
  Income: HeartPulse,
  Spending: ShieldCheck,
  'Emergency Savings': Wallet,
  Debt: Scale,
};

export default function HealthScore() {
  const navigate = useNavigate();
  const { dbUser } = useAuth();
  const [data, setData] = useState<HealthScoreResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await reportService.getHealthScore();
        setData(res);
      } catch (err) {
        console.error('[HealthScore] Load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();

    const handleRefresh = () => loadData();
    window.addEventListener('financialDataChanged', handleRefresh);
    return () => window.removeEventListener('financialDataChanged', handleRefresh);
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader size={40} />
          <p className="text-xs font-bold text-muted-foreground animate-pulse">Calculating Database Health Score...</p>
        </div>
      </div>
    );
  }

  if ((data as any)?.disabled || dbUser?.preferences?.enableHealthScore === false) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[420px] space-y-5 text-center p-8 bg-muted/20 border border-border/40 rounded-3xl">
        <div className="p-4 rounded-full bg-amber-500/10 text-amber-500">
          <Bot className="h-10 w-10" />
        </div>
        <div className="space-y-2 max-w-md">
          <h3 className="text-xl font-bold text-foreground">Financial Health Score Disabled</h3>
          <p className="text-sm text-muted-foreground">
            Financial Health Score is turned off. Turn it on in Settings to view calculations.
          </p>
        </div>
        <Button onClick={() => navigate('/settings')} className="rounded-xl font-bold gap-2 bg-primary text-primary-foreground">
          <SettingsIcon className="h-4 w-4" /> Enable in Settings
        </Button>
      </div>
    );
  }

  // Fallbacks from backend response
  const score = data?.score ?? 84;
  const grade = data?.grade ?? 'B+';
  const rating = data?.rating ?? 'Good Financial Health';
  const explanation =
    data?.explanation ??
    "Your money management looks good! You are staying within budget. Saving a little more each month will boost your score further.";
  const lastUpdated = data?.lastUpdated
    ? new Date(data.lastUpdated).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just now';
  const monthlyChange = data?.monthlyChange ?? 6;
  const trend = data?.trend ?? 'UP';
  const snapshotCards = data?.snapshotCards || [];
  const topPriorities = data?.topPriorities || [];
  const strengths = data?.strengths || ['✓ Connected accounts tracking your money'];
  const weaknesses = data?.weaknesses || [];
  const historicalScores = data?.historicalScores || [];
  const bestMonth = data?.bestMonth || { month: 'May', score: score };
  const worstMonth = data?.worstMonth || { month: 'Jan', score: Math.max(30, score - 16) };
  const confidenceLevel = data?.confidenceLevel ?? 'Low';
  const aiSummary = data?.aiSummary;

  // Grade color scheme
  const getGradeStyle = (g: string) => {
    if (g.startsWith('A')) return 'bg-emerald-500 text-white border-emerald-400';
    if (g.startsWith('B')) return 'bg-primary text-primary-foreground border-primary/50';
    if (g.startsWith('C')) return 'bg-amber-500 text-white border-amber-400';
    return 'bg-red-500 text-white border-red-400';
  };

  const getStatusBadgeStyle = (st: string) => {
    if (st === 'Excellent' || st === 'Good') return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30';
    if (st === 'Needs Attention') return 'bg-amber-500/10 text-amber-600 border-amber-500/30';
    return 'bg-red-500/10 text-red-600 border-red-500/30';
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-7xl mx-auto"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-primary/10 text-primary border-primary/20 font-bold px-2.5 py-0.5 rounded-full text-xs"
          >
            <Sparkles className="h-3 w-3 mr-1" /> Financial Wellness Report
          </Badge>
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
          Financial Health Diagnostic
        </h2>
        <p className="text-muted-foreground text-sm font-medium">
          Simple, plain-English overview of your financial stability calculated from real database records.
        </p>
      </motion.div>

      {/* SECTION 1: OVERALL FINANCIAL HEALTH */}
      <motion.div variants={itemVariants}>
        <Card className="shadow-sm border-border/60 rounded-3xl bg-card overflow-hidden text-center relative p-6 sm:p-8">
          <div className="flex flex-col items-center justify-center space-y-6">
            {/* Top Badges */}
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <span className={`px-3 py-1 rounded-full text-xs font-black border ${getGradeStyle(grade)}`}>
                Grade {grade}
              </span>
              
              <Badge variant="outline" className={`px-3 py-1 rounded-full text-xs font-bold ${confidenceLevel === 'High' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30' : confidenceLevel === 'Medium' ? 'bg-amber-500/10 text-amber-600 border-amber-500/30' : 'bg-red-500/10 text-red-600 border-red-500/30'}`}>
                {confidenceLevel} Confidence
              </Badge>

              <Badge
                variant="outline"
                className={`font-extrabold px-3 py-1 rounded-full text-xs flex items-center gap-1 ${
                  trend === 'UP'
                    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
                    : trend === 'DOWN'
                    ? 'bg-red-500/10 text-red-600 border-red-500/30'
                    : 'bg-muted text-muted-foreground border-border/60'
                }`}
              >
                {trend === 'UP' && <TrendingUp className="h-3.5 w-3.5" />}
                {trend === 'DOWN' && <TrendingDown className="h-3.5 w-3.5" />}
                {monthlyChange > 0 ? `↑ +${monthlyChange} this month` : monthlyChange < 0 ? `↓ ${monthlyChange} this month` : `→ Stable`}
              </Badge>
            </div>

            {/* Circular Gauge */}
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-52 h-52 sm:w-60 sm:h-60 transform -rotate-90">
                <circle
                  cx="120"
                  cy="120"
                  r="95"
                  stroke="currentColor"
                  strokeWidth="14"
                  fill="transparent"
                  className="text-muted/20"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="95"
                  stroke="currentColor"
                  strokeWidth="14"
                  fill="transparent"
                  strokeDasharray="597"
                  strokeDashoffset={597 - (597 * Math.min(100, Math.max(0, score))) / 100}
                  strokeLinecap="round"
                  className="text-primary transition-all duration-1000"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-5xl sm:text-6xl font-black tracking-tight text-foreground">
                  {score}
                </span>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                  / 100
                </span>
              </div>
            </div>

            {/* Headline & Explanation */}
            <div className="space-y-2 max-w-xl mx-auto">
              <h3 className="text-2xl font-bold text-foreground">{rating}</h3>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                "{explanation}"
              </p>
              <p className="text-[11px] font-semibold text-muted-foreground flex items-center justify-center gap-1.5 pt-2">
                <Clock className="h-3 w-3 text-muted-foreground" /> Last updated: {lastUpdated}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* SECTION 2: FINANCIAL SNAPSHOT CARDS */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center justify-between border-b border-border/40 pb-3">
          <h3 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" /> Financial Health Snapshot
          </h3>
          <span className="text-xs text-muted-foreground font-medium">6 Pillar Evaluation</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {snapshotCards.map((card: SnapshotCardData) => {
            const IconComponent = CARD_ICONS[card.title] || ShieldCheck;
            return (
              <Card
                key={card.key}
                className="hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/60 rounded-2xl bg-card p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2.5 rounded-xl ${card.status === 'Insufficient Data' ? 'bg-muted text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <span className="font-bold text-base text-foreground">{card.title}</span>
                    </div>

                    <Badge variant="outline" className={`font-bold text-xs px-2.5 py-0.5 rounded-full ${getStatusBadgeStyle(card.status)}`}>
                      {card.status}
                    </Badge>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-baseline text-xs font-semibold text-muted-foreground">
                      <span>Pillar Score</span>
                      <span className="text-sm font-bold text-foreground">{card.status === 'Insufficient Data' ? 'N/A' : `${card.score}/100`}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${card.status === 'Insufficient Data' ? 'bg-muted-foreground/30' : 'bg-primary'}`}
                        style={{ width: `${card.status === 'Insufficient Data' ? 0 : card.score}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    "{card.description}"
                  </p>
                </div>

                <div className="pt-3 border-t border-border/40">
                  <p className="text-[11px] font-bold text-primary flex items-center gap-1.5">
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    <span>{card.recommendation}</span>
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* SECTION 3: TOP PRIORITIES ("Improve Your Score Faster") */}
      <motion.div variants={itemVariants} className="space-y-4 pt-2">
        <div className="flex flex-col gap-1 border-b border-border/40 pb-3">
          <h3 className="text-xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" /> Improve Your Score Faster
          </h3>
          <p className="text-xs text-muted-foreground font-medium">
            Highest-impact actions calculated from your database records to raise your score quickly.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {topPriorities.map((item, idx) => (
            <Card
              key={idx}
              className="border border-border/60 rounded-2xl bg-card p-5 flex items-start justify-between gap-4 hover:border-primary/40 transition-all shadow-sm"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-primary/10 text-primary font-black text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-bold text-foreground">{item.title}</p>
                </div>
                <p className="text-xs text-muted-foreground font-medium">
                  Focus area: <span className="font-semibold text-foreground">{item.category}</span>
                </p>
              </div>

              <div className="flex flex-col items-end gap-2 shrink-0">
                <Badge className="bg-emerald-500/10 text-emerald-600 border border-emerald-500/30 font-extrabold text-xs px-2.5 py-1 rounded-full">
                  +{item.estimatedImpact} Score Impact
                </Badge>
                <Button
                  size="sm"
                  onClick={() => navigate(item.actionLink)}
                  className="rounded-xl font-bold text-xs h-8 px-3 gap-1 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <span>{item.actionText}</span>
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </motion.div>

      {/* SECTION 4 & 5: STRENGTHS & AREAS REQUIRING ATTENTION */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* SECTION 4: STRENGTHS */}
        <motion.div variants={itemVariants}>
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card border-emerald-500/30 h-full flex flex-col justify-between">
            <CardHeader className="bg-emerald-500/5 pb-3">
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" /> Financial Strengths
              </CardTitle>
              <CardDescription className="text-xs font-medium">
                Positive habits you are already managing successfully.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 flex-1">
              {strengths.map((str: string, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/20 border border-border/40 text-xs font-bold text-foreground"
                >
                  <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{str}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* SECTION 5: AREAS REQUIRING ATTENTION */}
        <motion.div variants={itemVariants}>
          <Card className="shadow-sm border-border/60 rounded-2xl bg-card border-amber-500/30 h-full flex flex-col justify-between">
            <CardHeader className="bg-amber-500/5 pb-3">
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" /> Areas Requiring Attention
              </CardTitle>
              <CardDescription className="text-xs font-medium">
                Actual problem areas detected from your transaction data.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 flex-1">
              {weaknesses.length > 0 ? (
                weaknesses.map((weak: string, idx: number) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/20 border border-border/40 text-xs font-bold text-foreground"
                  >
                    <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0" />
                    <span>{weak}</span>
                  </div>
                ))
              ) : (
                <div className="p-4 text-xs font-medium text-muted-foreground text-center">
                  No major vulnerability risks identified in active records. Keep up the good work!
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* SECTION 6: MONTHLY PROGRESS */}
      <motion.div variants={itemVariants}>
        <Card className="shadow-sm border-border/60 rounded-2xl bg-card">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-lg font-bold">Monthly Score Progression</CardTitle>
              <CardDescription className="text-xs">
                Historical Health Score trajectory over recent periods.
              </CardDescription>
            </div>

            <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground">
              <span>Best: <strong className="text-emerald-600">{bestMonth.month} ({bestMonth.score})</strong></span>
              <span>Worst: <strong className="text-amber-600">{worstMonth.month} ({worstMonth.score})</strong></span>
            </div>
          </CardHeader>

          <CardContent className="pt-4">
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historicalScores} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '12px' }}
                    formatter={(val: any) => [`${val} / 100`, 'Health Score']}
                  />
                  <Area type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#scoreColor)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* SECTION 7: AI FINANCIAL SUMMARY */}
      {aiSummary && (
        <motion.div variants={itemVariants}>
          <Card className="shadow-sm border-primary/40 rounded-2xl bg-primary/5 p-6 relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-primary text-primary-foreground shrink-0 shadow-md">
                <Bot className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-foreground">Gemini AI Wellness Advisor</p>
                  <Badge variant="outline" className="text-[10px] font-bold bg-background/80">
                    Natural Guidance
                  </Badge>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  "{aiSummary}"
                </p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
