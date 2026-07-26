export interface NotificationWorkflowPreferences {
  quietHours: {
    start: string;
    end: string;
  };
  allowUrgentBypass: boolean;
  channels: Array<'in_app' | 'push' | 'sms' | 'email'>;
}

export interface NotificationWorkflowEvent {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  channel?: 'in_app' | 'push' | 'sms' | 'email';
  source?: 'system' | 'automation' | 'ai';
}

export interface NotificationDigest {
  unreadCount: number;
  priorityBreakdown: Record<'low' | 'medium' | 'high' | 'urgent', number>;
  byChannel: Record<string, number>;
}

export const buildNotificationDigest = (items: NotificationWorkflowEvent[]): NotificationDigest => {
  const priorityBreakdown = { low: 0, medium: 0, high: 0, urgent: 0 };
  const byChannel: Record<string, number> = {};

  items.forEach((item) => {
    priorityBreakdown[item.priority] += 1;
    const channel = item.channel || 'in_app';
    byChannel[channel] = (byChannel[channel] || 0) + 1;
  });

  return {
    unreadCount: items.filter((item) => !item.read).length,
    priorityBreakdown,
    byChannel,
  };
};

export const shouldRespectQuietHours = ({
  time,
  quietHours,
  priority,
}: {
  time: string;
  quietHours: NotificationWorkflowPreferences['quietHours'];
  priority: NotificationWorkflowEvent['priority'];
}) => {
  if (priority === 'urgent' && quietHours) {
    return false;
  }

  const [hh, mm] = time.split(':').map(Number);
  const currentMinutes = hh * 60 + mm;
  const [startH, startM] = quietHours.start.split(':').map(Number);
  const [endH, endM] = quietHours.end.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  if (startMinutes <= endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  }

  return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
};
