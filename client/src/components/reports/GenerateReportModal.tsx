import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { reportService, type ReportFilters } from '@/services/reportService';
import { FileText, Download, Loader2, Sparkles, SlidersHorizontal } from 'lucide-react';

interface GenerateReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ReportFilters;
}

export default function GenerateReportModal({ open, onOpenChange, filters }: GenerateReportModalProps) {
  const [timeframe, setTimeframe] = useState<string>('MONTHLY');
  const [format, setFormat] = useState<'PDF' | 'EXCEL' | 'CSV'>('PDF');
  const [loading, setLoading] = useState(false);

  // Preference Toggles State
  const [preferences, setPreferences] = useState({
    includeAiSummary: true,
    includeHealthScore: true,
    includeIncome: true,
    includeExpenses: true,
    includeCashFlow: true,
    includeBudget: true,
    includeCategories: true,
    includeForecast: true,
    includeTransactions: true,
    includeCharts: true,
  });

  useEffect(() => {
    if (open) {
      reportService.getPreferences()
        .then((pref) => {
          if (pref) {
            setPreferences((prev) => ({ ...prev, ...pref }));
          }
        })
        .catch(() => {});
    }
  }, [open]);

  const handleToggle = (key: string, val: boolean) => {
    const updated = { ...preferences, [key]: val };
    setPreferences(updated);
    reportService.updatePreferences(updated).catch(() => {});
  };

  const handleGenerate = async () => {
    try {
      setLoading(true);
      const blob = await reportService.exportReport(filters, format, timeframe);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const ext = format === 'EXCEL' ? 'xlsx' : format.toLowerCase();
      link.setAttribute('download', `Finora_${timeframe}_Report.${ext}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);

      onOpenChange(false);
    } catch (err) {
      console.error('Failed to generate report:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-6 border border-border/60 shadow-xl bg-card">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" /> Generate Financial Report
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Configure timeframes, format, and content sections for your comprehensive financial report.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Timeframe Selection */}
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Timeframe</Label>
            <div className="grid grid-cols-5 gap-2">
              {['WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY', 'CUSTOM'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`py-2 text-xs font-extrabold rounded-xl border transition-all ${
                    timeframe === tf
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                      : 'bg-muted/40 text-muted-foreground border-border/40 hover:bg-muted/80'
                  }`}
                >
                  {tf.charAt(0) + tf.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Export Format Selection */}
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Report Format</Label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'PDF', label: 'PDF Document', desc: 'Full branded report with tables & AI guidance' },
                { id: 'EXCEL', label: 'Excel (.xlsx)', desc: 'Multi-sheet formatted data workbook' },
                { id: 'CSV', label: 'CSV Spreadsheet', desc: 'Raw tabular metric data export' },
              ].map((f) => (
                <div
                  key={f.id}
                  onClick={() => setFormat(f.id as any)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    format === f.id
                      ? 'border-primary bg-primary/5 shadow-sm'
                      : 'border-border/60 hover:bg-muted/30'
                  }`}
                >
                  <p className="text-xs font-bold text-foreground">{f.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Section Toggles Grid */}
          <div className="space-y-3 pt-1 border-t border-border/40">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5 text-primary" /> Included Report Sections
              </Label>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-48 overflow-y-auto pr-1">
              {[
                { key: 'includeAiSummary', label: 'AI Executive Summary' },
                { key: 'includeHealthScore', label: 'Financial Health Score' },
                { key: 'includeIncome', label: 'Income Breakdown' },
                { key: 'includeExpenses', label: 'Expense Outflows' },
                { key: 'includeCashFlow', label: 'Cash Flow & Savings' },
                { key: 'includeBudget', label: 'Budget Performance' },
                { key: 'includeCategories', label: 'Category Breakdown' },
                { key: 'includeTransactions', label: 'Largest Outflows Table' },
              ].map((sec) => (
                <div key={sec.key} className="flex items-center justify-between p-2.5 rounded-xl border border-border/40 bg-muted/20">
                  <span className="text-xs font-medium text-foreground">{sec.label}</span>
                  <Switch
                    checked={(preferences as any)[sec.key]}
                    onCheckedChange={(v) => handleToggle(sec.key, v)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-border/40 gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="rounded-xl text-xs font-bold">
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleGenerate}
            disabled={loading}
            className="rounded-xl text-xs font-bold bg-primary text-primary-foreground shadow-sm gap-1.5"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Generate & Download {format}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
