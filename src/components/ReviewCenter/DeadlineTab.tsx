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
import { AlertCircle, Eye } from 'lucide-react';

interface DeadlineTabProps {
  tasks: any[];
  onReview: (task: any) => void;
}

export default function DeadlineTab({ tasks, onReview }: DeadlineTabProps) {
  // Filter tasks with due date within next 3 days
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);

  const deadlineTasks = tasks
    .filter(t => {
      if (!t.due_date) return false;
      const dueDate = new Date(t.due_date);
      dueDate.setHours(0, 0, 0, 0);
      return dueDate >= today && dueDate <= threeDaysLater;
    })
    .sort((a, b) => {
      if (!a.due_date || !b.due_date) return 0;
      return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
    });

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getDaysUntilDue = (dueDate: string): number => {
    const due = new Date(dueDate);
    due.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getUrgencyColor = (daysUntilDue: number): 'error' | 'warning' | 'info' => {
    if (daysUntilDue === 0) return 'error'; // Due today
    if (daysUntilDue === 1) return 'warning'; // Due tomorrow
    return 'info'; // Due in 2-3 days
  };

  const getUrgencyLabel = (daysUntilDue: number): string => {
    if (daysUntilDue === 0) return '🔴 Due Today';
    if (daysUntilDue === 1) return '🟠 Due Tomorrow';
    return `🟡 ${daysUntilDue}d left`;
  };

  if (deadlineTasks.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="textSecondary">
          No tasks with upcoming deadlines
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
            <TableCell sx={{ fontWeight: 600 }}>Days Until Due</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="center">
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {deadlineTasks.map((task) => {
            const daysUntilDue = getDaysUntilDue(task.due_date);
            const urgencyColor = getUrgencyColor(daysUntilDue);
            const urgencyLabel = getUrgencyLabel(daysUntilDue);

            return (
              <TableRow
                key={task.id}
                sx={{
                  backgroundColor:
                    daysUntilDue === 0
                      ? '#ffebee'
                      : daysUntilDue === 1
                      ? '#fff3e0'
                      : 'transparent',
                  '&:hover': { backgroundColor: '#f9f9f9' },
                }}
              >
                <TableCell>#{task.id}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {daysUntilDue === 0 && (
                      <AlertCircle size={16} style={{ color: '#f44336' }} />
                    )}
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {task.title}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {task.responsible?.full_name || 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(task.due_date)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={urgencyLabel}
                    size="small"
                    color={urgencyColor}
                    variant="filled"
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

