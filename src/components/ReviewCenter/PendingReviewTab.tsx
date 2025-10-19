import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  Typography,
  Chip,
} from '@mui/material';
import { Eye } from 'lucide-react';

interface PendingReviewTabProps {
  tasks: any[];
  onReview: (task: any) => void;
}

export default function PendingReviewTab({ tasks, onReview }: PendingReviewTabProps) {
  // Filter tasks in review status
  const pendingTasks = tasks
    .filter(t => t.status === 'review')
    .sort((a, b) => {
      if (!a.due_date || !b.due_date) return 0;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });

  const getTimeInReview = (createdAt: string): string => {
    const created = new Date(createdAt);
    const now = new Date();
    const hours = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60));
    
    if (hours < 1) return '< 1h';
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  };

  const isOverdueForReview = (createdAt: string): boolean => {
    const created = new Date(createdAt);
    const now = new Date();
    const hours = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60));
    return hours > 48; // Overdue if in review for more than 48 hours
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (pendingTasks.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="textSecondary">
          No tasks pending review
        </Typography>
      </Box>
    );
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>#</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Title</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Developer</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Due Date</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Time in Review</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="center">
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {pendingTasks.map((task) => {
            const overdue = isOverdueForReview(task.created_at);
            const timeInReview = getTimeInReview(task.created_at);

            return (
              <TableRow
                key={task.id}
                sx={{
                  backgroundColor: overdue ? '#fff3e0' : 'transparent',
                  '&:hover': { backgroundColor: '#f9f9f9' },
                }}
              >
                <TableCell>#{task.id}</TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {task.title}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {task.responsible?.full_name || 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {task.due_date ? formatDate(task.due_date) : 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={timeInReview}
                    size="small"
                    color={overdue ? 'error' : 'default'}
                    variant={overdue ? 'filled' : 'outlined'}
                  />
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<Eye size={16} />}
                    onClick={() => onReview(task)}
                  >
                    Review
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

