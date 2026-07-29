import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import {
  LineChart, BrainCircuit, Bot, ShieldCheck, ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function FeatureQuickNavCards() {
  const features = [
    {
      title: 'Spending Forecast',
      description: 'See projected cash flow & spending trajectory',
      icon: LineChart,
      color: 'text-indigo-500 bg-indigo-500/10 border-indigo-500/20',
      link: '/spending-forecast',
      cta: 'View Forecast',
    },
    {
      title: 'AI Insights & Patterns',
      description: 'Discover spending habits and smart savings tips',
      icon: BrainCircuit,
      color: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      link: '/ai-insights',
      cta: 'View Insights',
    },

    {
      title: 'AI Financial Copilot',
      description: 'Ask AI questions about your money anytime',
      icon: Bot,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      link: '/financial-copilot',
      cta: 'Ask Copilot',
    },
    {
      title: 'Health Score Diagnostic',
      description: 'Understand your overall financial wellness',
      icon: ShieldCheck,
      color: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
      link: '/health-score',
      cta: 'View Diagnostic',
    },
  ];

  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold tracking-tight uppercase text-muted-foreground">
          Deep-Dive Analytics & AI Tools
        </h3>
      </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, type: 'spring', stiffness: 280, damping: 22 }}
            >
              <Link to={feature.link} className="block group">
                <Card className="rounded-2xl border-border/50 hover:border-primary/40 hover:shadow-md transition-all duration-300 h-full">
                  <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className={`p-2 rounded-xl border ${feature.color}`}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold group-hover:text-primary transition-colors">
                          {feature.title}
                        </h4>
                        <p className="text-xs text-muted-foreground font-medium mt-0.5 line-clamp-2">
                          {feature.description}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-primary group-hover:underline inline-flex items-center gap-1">
                      {feature.cta}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
