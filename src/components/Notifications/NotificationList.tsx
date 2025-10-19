import { Box, Typography, CircularProgress, Paper } from '@mui/material';
import NotificationItem from './NotificationItem';
import type { Notification } from '@/hooks/useNotifications';

interface NotificationListProps {
  notifications: Notification[];
  loading?: boolean;
  onMarkAsRead: (id: number) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  onNavigate?: (url: string) => void;
}

export default function NotificationList({
  notifications,
  loading = false,
  onMarkAsRead,
  onDelete,
  onNavigate,
}: NotificationListProps) {
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (notifications.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="body1" color="textSecondary">
          No notifications
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ borderRadius: 1 }}>
      {notifications.map((notification) => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onMarkAsRead={onMarkAsRead}
          onDelete={onDelete}
          onNavigate={onNavigate}
        />
      ))}
    </Paper>
  );
}

