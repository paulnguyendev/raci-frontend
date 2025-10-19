import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Typography,
  Chip,
} from '@mui/material';
import { CheckCircle } from 'lucide-react';

interface DoneTabProps {
  tasks: any[];
}

export default function DoneTab({ tasks }: DoneTabProps) {
  // Filter tasks with status = done
  const doneTasks = tasks
    .filter(t => t.status === 'done')
    .sort((a, b) => {
      if (!a.completed_at || !b.completed_at) return 0;
      return new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime();
    });

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const getApprovalStatus = (task: any): string => {
    if (task.approval_proof) {
      return 'Approved by Client';
    }
    return 'Pending Client Approval';
  };

  if (doneTasks.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography color="textSecondary">
          No completed tasks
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
            <TableCell sx={{ fontWeight: 600 }}>Completed Date</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Approval Status</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {doneTasks.map((task) => {
            const approvalStatus = getApprovalStatus(task);
            const isApproved = !!task.approval_proof;

            return (
              <TableRow
                key={task.id}
                sx={{
                  backgroundColor: isApproved ? '#f1f8e9' : 'transparent',
                  '&:hover': { backgroundColor: '#f9f9f9' },
                }}
              >
                <TableCell>#{task.id}</TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CheckCircle size={16} style={{ color: '#4caf50' }} />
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
                    {task.completed_at ? formatDate(task.completed_at) : 'N/A'}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={approvalStatus}
                    size="small"
                    color={isApproved ? 'success' : 'warning'}
                    variant="outlined"
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

