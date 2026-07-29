import { prisma } from '../prisma/client';
import { NotificationType } from '@prisma/client';

export class NotificationService {
  /**
   * Get all notifications for a user
   */
  async getUserNotifications(userId: string) {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return {
      notifications,
      unreadCount,
    };
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(userId: string, notificationId: string) {
    return await prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string) {
    return await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  /**
   * Delete a single notification
   */
  async deleteNotification(userId: string, notificationId: string) {
    return await prisma.notification.deleteMany({
      where: { id: notificationId, userId },
    });
  }

  /**
   * Clear all notifications for user
   */
  async clearAll(userId: string) {
    return await prisma.notification.deleteMany({
      where: { userId },
    });
  }

  /**
   * Helper to create a notification for a user
   */
  async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    link?: string
  ) {
    try {
      return await prisma.notification.create({
        data: {
          userId,
          type,
          title,
          message,
          link: link || null,
        },
      });
    } catch (err: any) {
      console.error('[NotificationService] Failed to create notification:', err);
      return null;
    }
  }
}

export const notificationService = new NotificationService();
