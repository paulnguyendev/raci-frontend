import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Paper,
  Box,
  Typography,
  Button,
  Divider,
  Stack,
  CircularProgress,
} from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Dot } from 'lucide-react';
import type { Notification } from '@/hooks/useNotifications';

interface NotificationDropdownProps {
  notifications: Notification[];
  onClose: () => void;
  onMarkAsRead: (id: number) => Promise<void>;
  onMarkAllAsRead: () => Promise<void>;
}

export default function NotificationDropdown({
  notifications,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
}: NotificationDropdownProps) {
  const navigate = useNavigate();
  const [marking, setMarking] = useState(false);

  const handleMarkAsRead = async (id: number) => {
    await onMarkAsRead(id);
  };

  const handleMarkAllAsRead = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setMarking(true);
    try {
      await onMarkAllAsRead();
    } finally {
      setMarking(false);
    }
  };

  const handleNotificationClick = async (notif: Notification) => {
    // Mark as read if unread
    if (!notif.is_read) {
      await handleMarkAsRead(notif.id);
    }
    // Navigate to task if link_url exists
    if (notif.link_url) {
      onClose();
      navigate(notif.link_url);
    }
  };

  const recentNotifications = notifications.slice(0, 5);

  return (
    <Paper
      sx={{
        position: 'absolute',
        right: 0,
        top: '100%',
        mt: 1,
        width: { xs: '90vw', sm: 320 },
        maxHeight: 500,
        zIndex: 1300,
        boxShadow: 3,
        borderRadius: 1,
      }}
    >
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: '1px solid #e0e0e0' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Notifications
        </Typography>
      </Box>

      {/* Notifications List */}
      <Box sx={{ maxHeight: 350, overflowY: 'auto' }}>
        {recentNotifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="textSecondary">
              No notifications
            </Typography>
          </Box>
        ) : (
          recentNotifications.map((notif) => (
            <Box
              key={notif.id}
              sx={{
                p: 2,
                borderBottom: '1px solid #f0f0f0',
                display: 'flex',
                gap: 1.5,
                alignItems: 'flex-start',
                cursor: 'pointer',
                backgroundColor: notif.is_read ? 'transparent' : '#f9f9f9',
                transition: 'background-color 0.2s ease',
                '&:hover': {
                  backgroundColor: '#f5f5f5',
                },
              }}
              onClick={() => handleNotificationClick(notif)}
            >
              {/* Unread Indicator */}
              {!notif.is_read && (
                <Dot
                  size={16}
                  style={{
                    color: '#2196f3',
                    marginTop: 2,
                    flexShrink: 0,
                  }}
                  fill="#2196f3"
                />
              )}

              {/* Content */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: notif.is_read ? 400 : 600,
                    mb: 0.5,
                    wordBreak: 'break-word',
                  }}
                >
                  {notif.subject}
                </Typography>
                <Typography
                  variant="caption"
                  color="textSecondary"
                  sx={{ display: 'block', mb: 0.5 }}
                >
                  {formatDistanceToNow(new Date(notif.created_at), {
                    addSuffix: true,
                    locale: vi,
                  })}
                </Typography>
                {notif.body && (
                  <Typography
                    variant="caption"
                    color="textSecondary"
                    sx={{
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      wordBreak: 'break-word',
                    }}
                  >
                    {notif.body}
                  </Typography>
                )}
              </Box>
            </Box>
          ))
        )}
      </Box>

      {/* Footer */}
      <Divider />
      <Box sx={{ p: 1.5, display: 'flex', gap: 1, justifyContent: 'space-between' }}>
        <Button
          size="small"
          onClick={() => {
            onClose();
            navigate('/notifications');
          }}
          sx={{
            fontSize: '0.875rem',
            fontWeight: 500,
            color: '#1e40af',
            textTransform: 'none',
            '&:hover': {
              backgroundColor: 'transparent',
              textDecoration: 'underline',
            },
          }}
        >
          View All
        </Button>

        <Stack direction="row" spacing={0.5}>
          <Button
            size="small"
            onClick={handleMarkAllAsRead}
            disabled={marking || notifications.every((n) => n.is_read)}
            sx={{
              fontSize: '0.75rem',
              textTransform: 'none',
              color: '#666',
              '&:hover': {
                backgroundColor: '#f5f5f5',
              },
            }}
          >
            {marking ? <CircularProgress size={14} /> : 'Mark all as read'}
          </Button>
        </Stack>
      </Box>
    </Paper>
  );
}

