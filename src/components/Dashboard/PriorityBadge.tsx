import type { ChipProps } from '@mui/material';
import TaskBadge from '@/components/ui/TaskBadge';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

interface PriorityBadgeProps extends Omit<ChipProps, 'label'> {
  priority: TaskPriority;
}

/**
 * PriorityBadge Component
 *
 * Wrapper around TaskBadge for displaying task priority.
 * Uses WCAG AA compliant colors.
 */
export default function PriorityBadge({ priority, ...props }: PriorityBadgeProps) {
  // Filter out MUI Chip props that would override our styling
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { color: _color, variant: _variant, ...restProps } = props as Record<string, unknown>;

  return (
    <TaskBadge
      variant="priority"
      value={priority}
      badgeSize="small"
      {...restProps}
    />
  );
}

