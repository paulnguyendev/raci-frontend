import { Tabs, Tab, Box, Chip } from '@mui/material';
import type { Notification } from '@/hooks/useNotifications';

export type FilterType = 'all' | 'unread' | 'in_app' | 'email';

interface NotificationFiltersProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  notifications: Notification[];
}

export default function NotificationFilters({
  activeFilter,
  onFilterChange,
  notifications,
}: NotificationFiltersProps) {
  const counts = {
    all: notifications.length,
    unread: notifications.filter((n) => !n.is_read).length,
    in_app: notifications.filter((n) => n.channel === 'in_app').length,
    email: notifications.filter((n) => n.channel === 'email').length,
  };

  const filters: Array<{ id: FilterType; label: string; icon?: string }> = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'in_app', label: 'In-App' },
    { id: 'email', label: 'Email' },
  ];

  return (
    <Box sx={{ borderBottom: '1px solid #e0e0e0' }}>
      <Tabs
        value={activeFilter}
        onChange={(_, newValue) => onFilterChange(newValue)}
        sx={{
          '& .MuiTab-root': {
            textTransform: 'none',
            fontSize: '0.95rem',
            fontWeight: 500,
          },
        }}
      >
        {filters.map((filter) => (
          <Tab
            key={filter.id}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {filter.label}
                {counts[filter.id] > 0 && (
                  <Chip
                    label={counts[filter.id]}
                    size="small"
                    sx={{
                      height: 20,
                      minWidth: 24,
                      backgroundColor:
                        filter.id === 'unread' ? '#f44336' : '#e0e0e0',
                      color: filter.id === 'unread' ? 'white' : 'inherit',
                    }}
                  />
                )}
              </Box>
            }
            value={filter.id}
          />
        ))}
      </Tabs>
    </Box>
  );
}

