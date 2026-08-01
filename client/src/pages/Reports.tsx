import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, FileText, Download, Mail, Calendar, History, Loader2, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { accountService } from '@/services/accountService';
import type { Account } from '@/services/accountService';
import {
  reportService,
  type ReportSummary,
  type CashFlowPoint,
  type CategoryBreakdownItem,
  type LargestTransaction,
  type BudgetVsActual,
  type ReportInsight,
  type ReportFilters,
  type HealthScoreResponse,
} from '@/services/reportService';

import ReportFiltersBar, { getDefaultFilters } from '@/components/reports/ReportFilters';
import ExecutiveSummaryCard from '@/components/reports/ExecutiveSummaryCard';
import KpiCards from '@/components/reports/KpiCards';
import CashFlowChart from '@/components/reports/CashFlowChart';
import CategoryDonut from '@/components/reports/CategoryDonut';
import BudgetVsActualChart from '@/components/reports/BudgetVsActual';
import LargestTransactions from '@/components/reports/LargestTransactions';
import SpendingInsights from '@/components/reports/SpendingInsights';
import FeatureQuickNavCards from '@/components/reports/FeatureQuickNavCards';

import GenerateReportModal from '@/components/reports/GenerateReportModal';
import ScheduleReportModal from '@/components/reports/ScheduleReportModal';
import ReportHistoryDrawer from '@/components/reports/ReportHistoryDrawer';

import {
  KpiSkeleton,
  ChartSkeleton,
  DonutSkeleton,
  TableSkeleton,
  InsightsSkeleton,
} from '@/components/reports/ReportSkeletons';

// ─── Framer variants ──────────────────────────────────────────────────────────

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};

const item = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 280, damping: 22 } },
};

// ─── Executive Dashboard Page ──────────────────────────────────────────────────

export default function Reports() {
  const [filters, setFilters] = useState<ReportFilters>(getDefaultFilters);
  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Modal & Toolbar States
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Data state
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [healthScoreData, setHealthScoreData] = useState<HealthScoreResponse | null>(null);
  const [cashFlow, setCashFlow] = useState<CashFlowPoint[]>([]);
  const [expenseBreakdown, setExpenseBreakdown] = useState<CategoryBreakdownItem[]>([]);
  const [largestTxns, setLargestTxns] = useState<LargestTransaction[]>([]);
  const [budgetActual, setBudgetActual] = useState<BudgetVsActual | null | undefined>(undefined);
  const [insights, setInsights] = useState<ReportInsight[]>([]);

  // Loading states
  const [loadingKpi, setLoadingKpi] = useState(true);
  const [loadingCharts, setLoadingCharts] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(true);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleQuickDownload = async (format: 'PDF' | 'EXCEL' | 'CSV') => {
    try {
      showToast(`Generating ${format} report download...`);
      const blob = await reportService.exportReport(filters, format);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const ext = format === 'EXCEL' ? 'xlsx' : format.toLowerCase();
      link.setAttribute('download', `Finora_Executive_Report.${ext}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
      showToast(`Report downloaded successfully as ${format}`);
    } catch (err) {
      console.error('Download error:', err);
      showToast('Failed to download report file');
    }
  };

  const handleSendEmail = async () => {
    try {
      setSendingEmail(true);
      showToast('Generating PDF & sending email report...');
      const res = await reportService.sendEmailReport(filters);
      if (res.success) {
        showToast(res.message || 'Report emailed successfully!');
      }
    } catch (err: any) {
      console.error('Send email error:', err);
      showToast(err.message || 'Failed to send email report');
    } finally {
      setSendingEmail(false);
    }
  };

  // Fetch accounts once
  useEffect(() => {
    accountService.getAccounts()
      .then((accs) => setAccounts(Array.isArray(accs) ? accs : []))
      .catch(() => setAccounts([]));
  }, []);

  // ── Fetch cash flow (depends on granularity too) ──────────────────────────
  const fetchCashFlow = useCallback(async () => {
    try {
      const data = await reportService.getCashFlow(filters, granularity);
      setCashFlow(data);
    } catch {
      setCashFlow([]);
    }
  }, [filters, granularity]);

  useEffect(() => {
    fetchCashFlow();
  }, [fetchCashFlow]);

  // ── Main executive data fetch ─────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setLoadingKpi(true);
    setLoadingCharts(true);
    setLoadingDetails(true);

    try {
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();

      // Parallel fetch for streamlined Executive Dashboard data
      const [
        summaryData,
        expenseData,
        largestData,
        insightsData,
        healthData,
      ] = await Promise.all([
        reportService.getSummary(filters),
        reportService.getCategoryBreakdown(filters, 'EXPENSE'),
        reportService.getLargestTransactions(filters),
        reportService.getInsights(filters),
        reportService.getHealthScore(filters).catch(() => null),
      ]);

      setSummary(summaryData);
      setHealthScoreData(healthData);
      setLoadingKpi(false);

      setExpenseBreakdown(expenseData);
      setLoadingCharts(false);

      setLargestTxns(largestData);
      setInsights(insightsData);
      setLoadingDetails(false);

      // Fetch budget status asynchronously
      reportService.getBudgetVsActual(month, year, filters)
        .then((budgetData) => setBudgetActual(budgetData))
        .catch(() => setBudgetActual(null));

    } catch (err) {
      console.error('Reports executive dashboard fetch error:', err);
      setLoadingKpi(false);
      setLoadingCharts(false);
      setLoadingDetails(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6 pb-12">

      {/* Page Heading & Action Toolbar */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/10 rounded-xl">
            <LayoutDashboard className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Reports</h2>
            <p className="text-xs text-muted-foreground font-medium mt-0.5">
              Financial performance overview, exports, and scheduled delivery
            </p>
          </div>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Generate Report Button */}
          <Button
            size="sm"
            onClick={() => setShowGenerateModal(true)}
            className="rounded-xl text-xs font-bold bg-primary text-primary-foreground shadow-sm gap-1.5 h-9"
          >
            <FileText className="h-4 w-4" /> Generate Report
          </Button>

          {/* Quick Download Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="rounded-xl text-xs font-bold gap-1.5 h-9 border-border/60">
                <Download className="h-4 w-4 text-primary" /> Download <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="rounded-xl w-44">
              <DropdownMenuItem onClick={() => handleQuickDownload('PDF')} className="text-xs font-semibold cursor-pointer">
                PDF Document (.pdf)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleQuickDownload('EXCEL')} className="text-xs font-semibold cursor-pointer">
                Excel Workbook (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleQuickDownload('CSV')} className="text-xs font-semibold cursor-pointer">
                CSV Spreadsheet (.csv)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Send Email Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleSendEmail}
            disabled={sendingEmail}
            className="rounded-xl text-xs font-bold gap-1.5 h-9 border-border/60 hover:border-primary/40 hover:bg-primary/5"
          >
            {sendingEmail ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Mail className="h-4 w-4 text-emerald-500" />}
            Send Report
          </Button>

          {/* Schedule Reports Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowScheduleModal(true)}
            className="rounded-xl text-xs font-bold gap-1.5 h-9 border-border/60"
          >
            <Calendar className="h-4 w-4 text-amber-500" /> Schedule
          </Button>

          {/* Report History Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowHistoryDrawer(true)}
            className="rounded-xl text-xs font-bold gap-1.5 h-9"
          >
            <History className="h-4 w-4 text-muted-foreground" /> History
          </Button>
        </div>
      </motion.div>

      {/* Toast Notification Message */}
      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-primary text-xs font-semibold flex items-center gap-2 shadow-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
          <span>{toastMsg}</span>
        </motion.div>
      )}

      {/* Sticky Filters */}
      <motion.div variants={item}>
        <ReportFiltersBar filters={filters} accounts={accounts} onChange={setFilters} />
      </motion.div>

      {/* SECTION 1: Executive Summary */}
      {summary && (
        <motion.div variants={item}>
          <ExecutiveSummaryCard summary={summary} />
        </motion.div>
      )}

      <motion.div variants={item}>
        {loadingKpi || !summary ? <KpiSkeleton /> : <KpiCards data={summary} healthScoreData={healthScoreData} />}
      </motion.div>

      {/* SECTION 2: Cash Flow Overview & Expense Breakdown */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-5 items-stretch">
        <div className="lg:col-span-3 h-full flex flex-col">
          {loadingCharts
            ? <ChartSkeleton height={300} />
            : <CashFlowChart
                data={cashFlow}
                granularity={granularity}
                onGranularityChange={setGranularity}
              />}
        </div>
        <div className="lg:col-span-2 h-full flex flex-col">
          {loadingCharts
            ? <DonutSkeleton />
            : <CategoryDonut data={expenseBreakdown} type="EXPENSE" filters={filters} />}
        </div>
      </motion.div>

      {/* SECTION 3 & 4: Budget Snapshot & Transaction Snapshot */}
      <motion.div variants={item} className="grid gap-6 lg:grid-cols-2 items-stretch">
        <div className="h-full flex flex-col">
          {budgetActual === undefined
            ? <ChartSkeleton height={280} />
            : <BudgetVsActualChart data={budgetActual} />}
        </div>
        <div className="h-full flex flex-col">
          {loadingDetails
            ? <TableSkeleton rows={5} />
            : <LargestTransactions data={largestTxns} totalCount={summary?.transactionCount} />}
        </div>
      </motion.div>

      {/* SECTION 5: Monthly Insights */}
      <motion.div variants={item}>
        {loadingDetails
          ? <InsightsSkeleton />
          : <SpendingInsights data={insights} />}
      </motion.div>

      {/* SECTION 6: Feature Quick Navigation CTAs */}
      <motion.div variants={item}>
        <FeatureQuickNavCards />
      </motion.div>

      {/* System Modals & Drawers */}
      <GenerateReportModal
        open={showGenerateModal}
        onOpenChange={setShowGenerateModal}
        filters={filters}
      />

      <ScheduleReportModal
        open={showScheduleModal}
        onOpenChange={setShowScheduleModal}
      />

      <ReportHistoryDrawer
        open={showHistoryDrawer}
        onOpenChange={setShowHistoryDrawer}
        filters={filters}
      />

    </motion.div>
  );
}
