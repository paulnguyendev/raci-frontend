import type { ChipProps } from '@mui/material';
import TaskBadge from '@/components/ui/TaskBadge';

export type TaskStatus = 'todo' | 'doing' | 'review' | 'approval' | 'done' | 'reopen';

interface StatusBadgeProps extends Omit<ChipProps, 'label'> {
  status: TaskStatus;
}

/**
 * StatusBadge Component
 *
 * Wrapper around TaskBadge for displaying task status.
 * Uses WCAG AA compliant colors.
 */
export default function StatusBadge({ status, ...props }: StatusBadgeProps) {
  // Filter out MUI Chip props that would override our styling
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { color: _color, variant: _variant, ...restProps } = props as Record<string, unknown>;

  return (
    <TaskBadge
      variant="status"
      value={status}
      badgeSize="small"
      {...restProps}
    />
  );
}

