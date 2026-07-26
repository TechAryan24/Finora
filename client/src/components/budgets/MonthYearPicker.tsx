import { useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { getCurrentMonthString, shiftMonth } from '@/lib/dateUtils';

interface MonthYearPickerProps {
  selectedMonth: string; // e.g. "July 2026"
  onChange: (monthStr: string) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_ABBRS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export default function MonthYearPicker({ selectedMonth, onChange }: MonthYearPickerProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Parse currently selected month and year
  const parseSelected = () => {
    const parts = (selectedMonth || getCurrentMonthString()).trim().split(' ');
    const monthIndex = MONTH_NAMES.findIndex(m => m.toLowerCase() === (parts[0] || '').toLowerCase());
    const year = parseInt(parts[1], 10) || new Date().getFullYear();
    return {
      monthIndex: monthIndex !== -1 ? monthIndex : new Date().getMonth(),
      year: isNaN(year) ? new Date().getFullYear() : year,
    };
  };

  const { monthIndex, year: currentSelectedYear } = parseSelected();
  const [pickerYear, setPickerYear] = useState<number>(currentSelectedYear);

  const realNow = new Date();
  const realCurrentMonthIndex = realNow.getMonth();
  const realCurrentYear = realNow.getFullYear();

  const handleSelectMonth = (idx: number) => {
    const monthName = MONTH_NAMES[idx];
    const newMonthStr = `${monthName} ${pickerYear}`;
    onChange(newMonthStr);
    setPopoverOpen(false);
  };

  const isCurrentRealMonth = (idx: number, year: number) => {
    return idx === realCurrentMonthIndex && year === realCurrentYear;
  };

  const isCurrentlySelected = (idx: number, year: number) => {
    return idx === monthIndex && year === currentSelectedYear;
  };

  return (
    <div className="flex items-center gap-1 bg-card p-1 rounded-xl border border-border/60 shadow-sm h-10 shrink-0">
      {/* Previous Month Arrow */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange(shiftMonth(selectedMonth, -1))}
        className="h-8 w-8 rounded-lg hover:bg-muted font-bold text-muted-foreground hover:text-foreground shrink-0"
        title="Previous Month"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {/* Popover Month/Year Trigger */}
      <Popover open={popoverOpen} onOpenChange={(open) => {
        setPopoverOpen(open);
        if (open) setPickerYear(currentSelectedYear);
      }}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 px-2.5 rounded-lg font-extrabold text-xs gap-1.5 hover:bg-muted text-foreground"
          >
            <CalendarIcon className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>{selectedMonth}</span>
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-[300px] p-4 rounded-2xl border border-border shadow-xl bg-card" align="center">
          {/* Header Year Stepper */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-border/50">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={() => setPickerYear(prev => prev - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>

            <span className="font-extrabold text-base tracking-tight text-foreground">
              {pickerYear}
            </span>

            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={() => setPickerYear(prev => prev + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* 12-Month Grid */}
          <div className="grid grid-cols-3 gap-2">
            {MONTH_ABBRS.map((abbr, idx) => {
              const selected = isCurrentlySelected(idx, pickerYear);
              const isToday = isCurrentRealMonth(idx, pickerYear);

              return (
                <Button
                  key={abbr}
                  type="button"
                  variant={selected ? 'default' : 'outline'}
                  onClick={() => handleSelectMonth(idx)}
                  className={`h-10 rounded-xl text-xs font-bold transition-all relative ${
                    selected
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : isToday
                      ? 'border-primary/50 text-primary font-extrabold bg-primary/5'
                      : 'border-border/40 hover:bg-muted'
                  }`}
                >
                  {abbr}
                  {isToday && !selected && (
                    <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </Button>
              );
            })}
          </div>

          {/* Jump to Current Month */}
          <div className="pt-3 mt-3 border-t border-border/50 flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange(getCurrentMonthString());
                setPopoverOpen(false);
              }}
              className="text-xs font-bold gap-1.5 text-primary hover:text-primary/80 h-8 rounded-lg"
            >
              <RotateCcw className="h-3 w-3" /> Jump to Current Month
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {/* Next Month Arrow */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onChange(shiftMonth(selectedMonth, 1))}
        className="h-8 w-8 rounded-lg hover:bg-muted font-bold text-muted-foreground hover:text-foreground shrink-0"
        title="Next Month"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Today Pill Reset if viewing non-current month */}
      {selectedMonth !== getCurrentMonthString() && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onChange(getCurrentMonthString())}
          className="h-7 px-2 text-[11px] font-extrabold rounded-lg text-primary bg-primary/10 hover:bg-primary/20 transition-all"
        >
          Today
        </Button>
      )}
    </div>
  );
}
