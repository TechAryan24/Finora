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
import { Badge } from '@/components/ui/badge';
import { reportService, type ReportFilters } from '@/services/reportService';
import { History, Download, Mail, Trash2, Loader2, Send } from 'lucide-react';

interface ReportHistoryDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: ReportFilters;
}

export default function ReportHistoryDrawer({ open, onOpenChange, filters }: ReportHistoryDrawerProps) {
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sendingEmailId, setSendingEmailId] = useState<string | null>(null);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const data = await reportService.getHistory();
      setHistoryItems(Array.isArray(data) ? data : []);
    } catch {
      setHistoryItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      loadHistory();
    }
  }, [open]);

  const handleDownload = async (item: any) => {
    try {
      const format = item.format || 'PDF';
      const blob = await reportService.exportReport(filters, format);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const ext = format === 'EXCEL' ? 'xlsx' : format.toLowerCase();
      link.setAttribute('download', `Finora_${item.reportType.replace(/\s+/g, '_')}.${ext}`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download report:', err);
    }
  };

  const handleEmailAgain = async (item: any) => {
    try {
      setSendingEmailId(item.id);
      await reportService.sendEmailReport(filters, item.sentToEmail || undefined);
      await loadHistory();
    } catch (err) {
      console.error('Failed to send email:', err);
    } finally {
      setSendingEmailId(null);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await reportService.deleteHistory(id);
      await loadHistory();
    } catch (err) {
      console.error('Failed to delete history item:', err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-2xl p-6 border border-border/60 shadow-xl bg-card max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-primary" /> Report Generation History
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            View audit history of generated and emailed financial reports, re-download files, or resend to email.
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          {loading ? (
            <div className="text-center py-10 space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
              <p className="text-xs text-muted-foreground font-medium">Loading history...</p>
            </div>
          ) : historyItems.length === 0 ? (
            <div className="text-center py-10 bg-muted/10 rounded-2xl border border-dashed border-border/40 space-y-2">
              <History className="h-8 w-8 text-muted-foreground mx-auto opacity-50" />
              <p className="text-sm font-semibold text-foreground">No Report History Yet</p>
              <p className="text-xs text-muted-foreground">Generated and emailed financial reports will appear here.</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              {historyItems.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold text-foreground">{item.reportType}</span>
                      <Badge variant="outline" className="text-[10px] font-bold uppercase">
                        {item.format}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className={`text-[10px] font-bold ${
                          item.status === 'SENT_EMAIL'
                            ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
                            : 'bg-primary/10 text-primary border-primary/20'
                        }`}
                      >
                        {item.status === 'SENT_EMAIL' ? 'Emailed' : 'Downloaded'}
                      </Badge>
                    </div>

                    <p className="text-xs text-muted-foreground font-medium">
                      Date Range: {item.dateRange} • Generated:{' '}
                      {new Date(item.generatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                    {item.sentToEmail && (
                      <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                        <Mail className="h-3 w-3 text-emerald-500" /> Sent to: {item.sentToEmail}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(item)}
                      className="rounded-xl text-xs font-bold h-8 px-2.5 gap-1 border-border/60"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEmailAgain(item)}
                      disabled={sendingEmailId === item.id}
                      className="rounded-xl text-xs font-bold h-8 px-2.5 gap-1 border-primary/30 text-primary hover:bg-primary/10"
                    >
                      {sendingEmailId === item.id ? <Send className="h-3.5 w-3.5 animate-pulse" /> : <Mail className="h-3.5 w-3.5" />}
                      Resend
                    </Button>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-xl text-xs font-bold h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <DialogFooter className="pt-2 border-t border-border/40">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="rounded-xl text-xs font-bold">
            Close History
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
