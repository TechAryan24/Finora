import React, { useState, useEffect, useCallback } from 'react';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  ShieldCheck,
  Info,
  Check,
  Trash2,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import {
  notificationService,
  type AppNotification,
} from '@/services/notificationService';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';

export function NotificationDropdown() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('[NotificationDropdown] Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    // Poll for notifications every 20 seconds or refresh on financial events
    const interval = setInterval(fetchNotifications, 20000);
    const handleRefresh = () => fetchNotifications();
    window.addEventListener('financialDataChanged', handleRefresh);

    return () => {
      clearInterval(interval);
      window.removeEventListener('financialDataChanged', handleRefresh);
    };
  }, [fetchNotifications]);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await notificationService.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('[NotificationDropdown] Mark read error:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('[NotificationDropdown] Mark all read error:', err);
    }
  };

  const handleClearAll = async () => {
    try {
      await notificationService.clearAll();
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error('[NotificationDropdown] Clear all error:', err);
    }
  };

  const handleNotificationClick = async (item: AppNotification) => {
    if (!item.isRead) {
      await handleMarkAsRead(item.id);
    }
    if (item.link) {
      setIsOpen(false);
      navigate(item.link);
    }
  };

  const getIcon = (type: AppNotification['type']) => {
    switch (type) {
      case 'BUDGET_ALERT':
        return <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />;
      case 'LARGE_EXPENSE':
        return <Receipt className="h-4 w-4 text-red-500 shrink-0" />;
      case 'HEALTH_SCORE':
        return <ShieldCheck className="h-4 w-4 text-blue-500 shrink-0" />;
      case 'WEEKLY_SUMMARY':
        return <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />;
      default:
        return <Info className="h-4 w-4 text-purple-500 shrink-0" />;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full h-10 w-10 text-muted-foreground hover:text-foreground"
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-extrabold text-white animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-[360px] sm:w-[400px] p-0 rounded-2xl border-border/60 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-3.5 px-4 bg-card border-b border-border/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <h4 className="text-sm font-extrabold text-foreground">Notifications</h4>
            {unreadCount > 0 && (
              <Badge variant="secondary" className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-primary/10 text-primary border border-primary/20">
                {unreadCount} new
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1">
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="h-7 text-[11px] font-bold text-muted-foreground hover:text-primary px-2"
                title="Mark all as read"
              >
                <Check className="h-3 w-3 mr-1" /> Mark all read
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="h-7 text-[11px] font-bold text-muted-foreground hover:text-red-500 px-2"
                title="Clear all notifications"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        {/* List Body */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-border/40">
          {loading && notifications.length === 0 ? (
            <div className="py-10 text-center text-xs font-semibold text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Loading notifications...</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center mx-auto text-muted-foreground">
                <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              </div>
              <p className="text-xs font-bold text-foreground">All caught up!</p>
              <p className="text-[11px] text-muted-foreground font-medium">
                No new notifications or financial alerts at this time.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => handleNotificationClick(item)}
                className={`p-3.5 px-4 flex items-start gap-3 transition-colors cursor-pointer group ${
                  !item.isRead
                    ? 'bg-primary/5 hover:bg-primary/10'
                    : 'hover:bg-muted/40'
                }`}
              >
                <div className="mt-0.5">{getIcon(item.type)}</div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs font-extrabold leading-none ${!item.isRead ? 'text-foreground font-extrabold' : 'text-muted-foreground font-semibold'}`}>
                      {item.title}
                    </p>
                    <span className="text-[10px] text-muted-foreground font-medium shrink-0">
                      {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                    {item.message}
                  </p>

                  {item.link && (
                    <span className="inline-flex items-center text-[10px] font-bold text-primary group-hover:underline gap-1 pt-0.5">
                      View details <ExternalLink className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                {!item.isRead && (
                  <button
                    type="button"
                    onClick={(e) => handleMarkAsRead(item.id, e)}
                    className="p-1 rounded-full hover:bg-background text-muted-foreground hover:text-primary transition-colors shrink-0"
                    title="Mark as read"
                  >
                    <span className="w-2 h-2 rounded-full bg-primary block" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default NotificationDropdown;
