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
  Tooltip,
} from '@mui/material';
import { Eye, Info } from 'lucide-react';

interface BypassedTabProps {
  tasks: any[];
  onReview: (task: any) => void;
}

export default function BypassedTab({ tasks, onReview }: BypassedTabProps) {
  // Filter tasks with mentor_review_pending = true (bypassed)
  const bypassedTasks = tasks
    .filter(t => t.mentor_review_pending === true)
    .sort((a, b) => {
      if (!a.updated_at || !b.updated_at) return 0;
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  if (bypassedTasks.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="textSecondary">
          No bypassed tasks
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
            <TableCell sx={{ fontWeight: 600 }}>Bypass Reason</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Date Bypassed</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="center">
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bypassedTasks.map((task) => {
            const bypassReason = task.mentor_comment || 'No reason provided';

            return (
              <TableRow
                key={task.id}
                sx={{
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
                  <Tooltip title={bypassReason}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        variant="body2"
                        sx={{
                          maxWidth: '200px',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {bypassReason}
                      </Typography>
                      <Info size={16} style={{ color: '#999' }} />
                    </Box>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {task.updated_at ? formatDate(task.updated_at) : 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Eye size={16} />}
                    onClick={() => onReview(task)}
                  >
                    View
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

