import {
  Box,
  Typography,
  Button,
  Chip,
  Stack,
  CircularProgress,
} from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Dot, Trash2 } from 'lucide-react';
import type { Notification } from '@/hooks/useNotifications';

interface NotificationItemProps {
  notification: Notification;
  onMarkAsRead: (id: number) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
  onNavigate?: (url: string) => void;
  loading?: boolean;
}

export default function NotificationItem({
  notification,
  onMarkAsRead,
  onDelete,
  onNavigate,
  loading = false,
}: NotificationItemProps) {
  const relativeTime = formatDistanceToNow(new Date(notification.created_at), {
    addSuffix: true,
    locale: vi,
  });

  const handleMarkAsRead = async () => {
    await onMarkAsRead(notification.id);
  };

  const handleDelete = async () => {
    if (onDelete) {
      await onDelete(notification.id);
    }
  };

  const handleNavigate = () => {
    if (notification.link_url && onNavigate) {
      onNavigate(notification.link_url);
      if (!notification.is_read) {
        handleMarkAsRead();
      }
    }
  };

  const getChannelColor = (channel: string) => {
    switch (channel) {
      case 'in_app':
        return 'primary';
      case 'email':
        return 'warning';
      case 'web_push':
        return 'info';
      default:
        return 'default';
    }
  };

  const getChannelLabel = (channel: string) => {
    switch (channel) {
      case 'in_app':
        return 'In-App';
      case 'email':
        return 'Email';
      case 'web_push':
        return 'Push';
      default:
        return channel;
    }
  };

  return (
    <Box
      sx={{
        p: 2,
        borderBottom: '1px solid #e0e0e0',
        backgroundColor: notification.is_read ? 'transparent' : '#f9f9f9',
        transition: 'background-color 0.2s ease',
        '&:hover': {
          backgroundColor: '#f5f5f5',
        },
        cursor: notification.link_url ? 'pointer' : 'default',
      }}
      onClick={handleNavigate}
    >
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        {/* Unread Indicator */}
        {!notification.is_read && (
          <Dot
            size={16}
            style={{
              color: '#2196f3',
              marginTop: 4,
              flexShrink: 0,
            }}
            fill="#2196f3"
          />
        )}

        {/* Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: notification.is_read ? 400 : 600,
                flex: 1,
              }}
            >
              {notification.subject}
            </Typography>
            <Chip
              label={getChannelLabel(notification.channel)}
              size="small"
              color={getChannelColor(notification.channel) as any}
              variant="outlined"
              sx={{ flexShrink: 0 }}
            />
          </Box>

          {notification.body && (
            <Typography
              variant="body2"
              color="textSecondary"
              sx={{
                mb: 1,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {notification.body}
            </Typography>
          )}

          <Typography variant="caption" color="textSecondary">
            {relativeTime}
          </Typography>
        </Box>

        {/* Actions */}
        <Stack direction="row" spacing={0.5} sx={{ flexShrink: 0 }}>
          {!notification.is_read && (
            <Button
              size="small"
              variant="text"
              onClick={(e) => {
                e.stopPropagation();
                handleMarkAsRead();
              }}
              disabled={loading}
              sx={{ fontSize: '0.75rem' }}
            >
              {loading ? <CircularProgress size={14} /> : 'Mark read'}
            </Button>
          )}

          {onDelete && (
            <Button
              size="small"
              variant="text"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              disabled={loading}
              sx={{ fontSize: '0.75rem', color: '#f44336' }}
            >
              <Trash2 size={14} />
            </Button>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

