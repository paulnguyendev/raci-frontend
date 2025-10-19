import { Box, Button, Stack } from '@mui/material';
import { Send, Edit2, MessageCircle } from 'lucide-react';
import { getAvailableStatuses } from '@/constants/statusTransitions';

interface ActionButtonsProps {
  task: any;
  onEdit?: () => void;
  onAddComment?: () => void;
  onStatusChangeClick?: () => void;
  loading?: boolean;
}

export default function ActionButtons({
  task,
  onEdit,
  onAddComment,
  onStatusChangeClick,
  loading = false,
}: ActionButtonsProps) {
  const getActionButtons = () => {
    const buttons: Array<{
      label: string;
      icon: React.ReactNode;
      onClick: () => void;
      variant?: 'contained' | 'outlined';
      color?: 'primary' | 'success' | 'error' | 'warning';
    }> = [];

    // Add Edit button for all statuses
    if (onEdit) {
      buttons.push({
        label: 'Edit',
        icon: <Edit2 size={16} />,
        onClick: onEdit,
        variant: 'outlined',
      });
    }

    // Check if there are available status transitions
    const availableStatuses = getAvailableStatuses(task.status);
    const hasStatusTransitions = availableStatuses.length > 0;

    // Add Change Status button only if there are available transitions
    if (hasStatusTransitions && onStatusChangeClick) {
      buttons.push({
        label: 'Change Status',
        icon: <Send size={16} />,
        onClick: () => onStatusChangeClick?.(),
        variant: 'contained',
        color: 'primary',
      });
    }

    // Add Comment button for statuses that allow comments
    if (onAddComment && ['todo', 'doing', 'review', 'approval', 'reopen'].includes(task.status)) {
      buttons.push({
        label: 'Add Comment',
        icon: <MessageCircle size={16} />,
        onClick: onAddComment,
        variant: 'outlined',
      });
    }

    return buttons;
  };

  const buttons = getActionButtons();

  return (
    <Box sx={{ pt: 2, borderTop: '1px solid #e0e0e0' }}>
      <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
        {buttons.map((btn, idx) => (
          <Button
            key={idx}
            size="small"
            variant={btn.variant || 'outlined'}
            color={btn.color || 'primary'}
            startIcon={btn.icon}
            onClick={btn.onClick}
            disabled={loading}
          >
            {btn.label}
          </Button>
        ))}
      </Stack>
    </Box>
  );
}

