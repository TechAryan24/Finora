import { apiClient } from './apiClient';

export interface AppNotification {
  id: string;
  userId: string;
  type: 'BUDGET_ALERT' | 'LARGE_EXPENSE' | 'WEEKLY_SUMMARY' | 'HEALTH_SCORE' | 'SYSTEM';
  title: string;
  message: string;
  isRead: boolean;
  link?: string | null;
  createdAt: string;
}

export interface NotificationResponseData {
  notifications: AppNotification[];
  unreadCount: number;
}

export const notificationService = {
  getNotifications: async (): Promise<NotificationResponseData> => {
    const res = await apiClient.get('/notifications');
    return res.data.data;
  },

  markAsRead: async (id: string): Promise<void> => {
    await apiClient.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await apiClient.patch('/notifications/read-all');
  },

  deleteNotification: async (id: string): Promise<void> => {
    await apiClient.delete(`/notifications/${id}`);
  },

  clearAll: async (): Promise<void> => {
    await apiClient.delete('/notifications/clear-all');
  },
};
