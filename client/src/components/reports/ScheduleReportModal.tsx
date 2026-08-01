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
import { Input } from '@/components/ui/input';
import { reportService } from '@/services/reportService';
import { Calendar, Clock, Loader2, Trash2, CheckCircle2 } from 'lucide-react';

interface ScheduleReportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ScheduleReportModal({ open, onOpenChange }: ScheduleReportModalProps) {
  const [frequency, setFrequency] = useState<string>('MONTHLY');
  const [format, setFormat] = useState<'PDF' | 'EXCEL' | 'CSV'>('PDF');
  const [deliveryDay, setDeliveryDay] = useState<number>(1);
  const [deliveryTime, setDeliveryTime] = useState<string>('09:00');
  const [includeCharts, setIncludeCharts] = useState<boolean>(true);
  const [includeAiInsights, setIncludeAiInsights] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);

  const [schedules, setSchedules] = useState<any[]>([]);

  const loadSchedules = async () => {
    try {
      const data = await reportService.getSchedules();
      setSchedules(Array.isArray(data) ? data : []);
    } catch {
      setSchedules([]);
    }
  };

  useEffect(() => {
    if (open) {
      loadSchedules();
    }
  }, [open]);

  const handleSaveSchedule = async () => {
    try {
      setLoading(true);
      await reportService.createSchedule({
        frequency,
        format,
        deliveryDay,
        deliveryTime,
        includeCharts,
        includeAiInsights,
        isActive: true,
      });
      await loadSchedules();
    } catch (err) {
      console.error('Failed to create report schedule:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    try {
      await reportService.deleteSchedule(id);
      await loadSchedules();
    } catch (err) {
      console.error('Failed to delete schedule:', err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-2xl p-6 border border-border/60 shadow-xl bg-card max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" /> Automated Scheduled Reports
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Set up automatic email delivery of executive financial reports directly to your inbox.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5 py-2">
          {/* Frequency & Format */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Frequency</Label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full h-9 rounded-xl border border-border/60 bg-muted/20 px-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="WEEKLY">Weekly (Every Monday)</option>
                <option value="MONTHLY">Monthly (1st of Month)</option>
                <option value="QUARTERLY">Quarterly (1st of Quarter)</option>
                <option value="YEARLY">Yearly (Jan 1st)</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Format</Label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full h-9 rounded-xl border border-border/60 bg-muted/20 px-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="PDF">PDF Document</option>
                <option value="EXCEL">Excel (.xlsx)</option>
                <option value="CSV">CSV Spreadsheet</option>
              </select>
            </div>
          </div>

          {/* Delivery Day & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Delivery Day of Month</Label>
              <Input
                type="number"
                min={1}
                max={28}
                value={deliveryDay}
                onChange={(e) => setDeliveryDay(parseInt(e.target.value) || 1)}
                className="h-9 rounded-xl border-border/60 bg-muted/20 text-xs font-semibold"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Delivery Time</Label>
              <Input
                type="time"
                value={deliveryTime}
                onChange={(e) => setDeliveryTime(e.target.value)}
                className="h-9 rounded-xl border-border/60 bg-muted/20 text-xs font-semibold"
              />
            </div>
          </div>

          {/* Include Toggles */}
          <div className="space-y-3 pt-2 border-t border-border/40">
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-border/40 bg-muted/20">
              <span className="text-xs font-medium text-foreground">Include AI Insights Summary</span>
              <Switch checked={includeAiInsights} onCheckedChange={setIncludeAiInsights} />
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-xl border border-border/40 bg-muted/20">
              <span className="text-xs font-medium text-foreground">Include Charts & Graphics</span>
              <Switch checked={includeCharts} onCheckedChange={setIncludeCharts} />
            </div>
          </div>

          {/* Active Schedules List */}
          <div className="space-y-3 pt-2 border-t border-border/40">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Active Schedules</Label>
            {schedules.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4 bg-muted/10 rounded-xl border border-dashed border-border/40">
                No active automated report schedules configured yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {schedules.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-muted/20">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-foreground">
                          {s.frequency} {s.format} Report
                        </p>
                        <p className="text-[10px] text-muted-foreground font-medium">
                          Delivers day {s.deliveryDay} at {s.deliveryTime} ({s.timeZone})
                        </p>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSchedule(s.id)}
                      className="h-8 w-8 p-0 rounded-lg text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="pt-2 border-t border-border/40 gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="rounded-xl text-xs font-bold">
            Close
          </Button>
          <Button
            size="sm"
            onClick={handleSaveSchedule}
            disabled={loading}
            className="rounded-xl text-xs font-bold bg-primary text-primary-foreground shadow-sm gap-1.5"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />}
            Save Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
