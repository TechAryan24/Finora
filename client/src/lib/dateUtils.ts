/**
 * Get current real-time month and year string (e.g., "July 2026")
 */
export const getCurrentMonthString = (): string => {
  return new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' });
};

/**
 * Generate a dynamic rolling list of month-year strings relative to the current system date.
 * Automatically adapts when years change (e.g. 2026 -> 2027).
 */
export const generateMonthOptions = (monthsBack = 12, monthsForward = 12): string[] => {
  const options: string[] = [];
  const now = new Date();

  for (let i = -monthsBack; i <= monthsForward; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthName = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
    options.push(monthName);
  }

  return options;
};

/**
 * Shift month string by delta (-1 for previous, +1 for next).
 * Correctly handles year transitions (e.g. Dec 2026 -> Jan 2027).
 */
export const shiftMonth = (currentMonthStr: string, delta: number): string => {
  if (!currentMonthStr) return getCurrentMonthString();
  const parts = currentMonthStr.trim().split(' ');
  if (parts.length !== 2) return currentMonthStr;

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const monthIdx = monthNames.findIndex(m => m.toLowerCase() === parts[0].toLowerCase());
  const year = parseInt(parts[1], 10);

  if (monthIdx === -1 || isNaN(year)) return currentMonthStr;

  const targetDate = new Date(year, monthIdx + delta, 1);
  return targetDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
};
