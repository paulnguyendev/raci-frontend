import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Paper,
  Typography,
  Button,
  Alert,
  Stack,
} from '@mui/material';
import { RefreshCw, Trash2 } from 'lucide-react';
import { MainLayout } from '@/components/Layout';
import NotificationFilters from '@/components/Notifications/NotificationFilters';
import type { FilterType } from '@/components/Notifications/NotificationFilters';
import NotificationSearch from '@/components/Notifications/NotificationSearch';
import NotificationList from '@/components/Notifications/NotificationList';
import { useNotifications } from '@/hooks/useNotifications';

export default function Notifications() {
  const navigate = useNavigate();
  const { notifications, loading, error, markAsRead, markAllAsRead, refetch } =
    useNotifications();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    let result = notifications;

    // Apply filter
    switch (activeFilter) {
      case 'unread':
        result = result.filter((n) => !n.is_read);
        break;
      case 'in_app':
        result = result.filter((n) => n.channel === 'in_app');
        break;
      case 'email':
        result = result.filter((n) => n.channel === 'email');
        break;
      default:
        break;
    }

    // Apply search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.subject.toLowerCase().includes(query) ||
          n.body?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [notifications, activeFilter, searchQuery]);

  const handleMarkAsRead = async (id: number) => {
    await markAsRead(id);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleDelete = async (_id: number) => {
    try {
      setDeleting(true);
      // TODO: Implement delete notification API
      // await notificationAPI.deleteNotification(id);
      // await refetch();
    } catch (err) {
      console.error('Error deleting notification:', err);
    } finally {
      setDeleting(false);
    }
  };

  const handleNavigate = (url: string) => {
    navigate(url);
  };

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Header */}
          <Paper
            sx={{
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              color: 'white',
              p: 4,
              borderRadius: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
                🔔 Notifications
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Manage all your notifications in one place
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<RefreshCw size={20} />}
              onClick={refetch}
              disabled={loading}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                },
              }}
            >
              Refresh
            </Button>
          </Paper>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" onClose={() => {}}>
              {error}
            </Alert>
          )}

          {/* Toolbar */}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Box sx={{ flex: 1 }}>
              <NotificationSearch value={searchQuery} onChange={setSearchQuery} />
            </Box>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                onClick={handleMarkAllAsRead}
                disabled={loading || notifications.every((n) => n.is_read)}
              >
                Mark all as read
              </Button>
              <Button
                variant="outlined"
                size="small"
                color="error"
                startIcon={<Trash2 size={16} />}
                disabled={deleting || notifications.length === 0}
              >
                Clear all
              </Button>
            </Stack>
          </Box>

          {/* Filters */}
          <NotificationFilters
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            notifications={notifications}
          />

          {/* Notification List */}
          <NotificationList
            notifications={filteredNotifications}
            loading={loading}
            onMarkAsRead={handleMarkAsRead}
            onDelete={handleDelete}
            onNavigate={handleNavigate}
          />

          {/* Results Info */}
          {!loading && filteredNotifications.length > 0 && (
            <Typography variant="caption" color="textSecondary" sx={{ textAlign: 'center' }}>
              Showing {filteredNotifications.length} of {notifications.length} notifications
            </Typography>
          )}
        </Box>
      </Container>
    </MainLayout>
  );
}

