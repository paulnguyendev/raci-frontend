import { Box, Typography, Button, Chip } from '@mui/material';
import { Edit2 } from 'lucide-react';
import DOMPurify from 'dompurify';
import StatusBadge from '../Dashboard/StatusBadge';
import PriorityBadge from '../Dashboard/PriorityBadge';

interface TaskHeaderProps {
  task: any;
  onEdit?: () => void;
}

export default function TaskHeader({ task, onEdit }: TaskHeaderProps) {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'done';

  const formatDate = (date: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  return (
    <Box sx={{ pb: 2, borderBottom: '1px solid #e0e0e0' }}>
      {/* Task ID and Title */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="caption" sx={{ color: '#666' }}>
            Task #{task.id}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 600, mt: 0.5 }}>
            {task.title}
          </Typography>
        </Box>
        {onEdit && (
          <Button
            size="small"
            startIcon={<Edit2 size={16} />}
            onClick={onEdit}
            sx={{ ml: 1 }}
          >
            Edit
          </Button>
        )}
      </Box>

      {/* Status, Priority, and Due Date */}
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
        <StatusBadge status={task.status || 'todo'} />
        <PriorityBadge priority={task.priority || 'medium'} />

        {task.due_date && (
          <Chip
            label={`Due: ${formatDate(task.due_date)}`}
            size="small"
            color={isOverdue ? 'error' : 'default'}
            variant={isOverdue ? 'filled' : 'outlined'}
          />
        )}
      </Box>

      {/* Description */}
      {task.description && (
        <Box sx={{ mt: 2 }}>
          <Box
            sx={{
              color: '#666',
              lineHeight: 1.6,
              fontSize: '14px',
              '& p': { margin: '0.5em 0' },
              '& ul, & ol': { marginLeft: '1.5em', margin: '0.5em 0' },
              '& li': { marginBottom: '0.25em' },
              '& code': { backgroundColor: '#f5f5f5', padding: '2px 4px', borderRadius: '3px', fontFamily: 'monospace' },
              '& pre': { backgroundColor: '#f5f5f5', padding: '8px', borderRadius: '4px', overflow: 'auto' },
              '& a': { color: '#1976d2', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } },
              '& h1, & h2, & h3': { margin: '0.5em 0', fontWeight: 600 },
            }}
            dangerouslySetInnerHTML={{
              __html: DOMPurify.sanitize(task.description, {
                ALLOWED_TAGS: ['b', 'i', 'u', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'a', 'pre', 'code'],
                ALLOWED_ATTR: ['href', 'target', 'rel']
              })
            }}
          />
        </Box>
      )}
    </Box>
  );
}

