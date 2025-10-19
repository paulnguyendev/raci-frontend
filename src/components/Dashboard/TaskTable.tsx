import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Typography,
  Tooltip,
  TablePagination,
} from '@mui/material';
import { Edit, Eye, Trash2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import StatusBadge from './StatusBadge';
import type { TaskStatus } from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import type { TaskPriority } from './PriorityBadge';
import UserAvatar from '@/components/UserAvatar/UserAvatar';

interface User {
  id?: number;
  full_name: string;
  email?: string;
  role?: string;
  avatar_url?: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  responsible?: User | string;
  mentor?: User | string;
  client?: User | string;
  dueDate: string;
  isOverdue?: boolean;
  daysOverdue?: number;
  createdBy?: any;
}

interface TaskTableProps {
  tasks: Task[];
  onView?: (task: Task) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
}

export default function TaskTable({ tasks, onView, onEdit, onDelete }: TaskTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const paginatedTasks = tasks.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const isOverdue = (dueDate: string): boolean => {
    return new Date(dueDate) < new Date();
  };

  const getDaysOverdue = (dueDate: string): number => {
    const due = new Date(dueDate);
    const today = new Date();
    const diffTime = today.getTime() - due.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <TableContainer component={Paper} sx={{ mt: 0 }}>
      <Table>
        <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>#</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Task Title</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Priority</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Responsible</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Mentor</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
            <TableCell sx={{ fontWeight: 600 }}>Due Date</TableCell>
            <TableCell sx={{ fontWeight: 600 }} align="center">
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} align="center" sx={{ py: 4 }}>
                <Typography color="textSecondary">No tasks found</Typography>
              </TableCell>
            </TableRow>
          ) : (
            paginatedTasks.map((task) => {
              const overdue = isOverdue(task.dueDate);
              const daysOverdue = overdue ? getDaysOverdue(task.dueDate) : 0;

              return (
                <TableRow
                  key={task.id}
                  sx={{
                    backgroundColor: overdue ? 'rgba(244, 67, 54, 0.05)' : 'transparent',
                    '&:hover': {
                      backgroundColor: overdue ? 'rgba(244, 67, 54, 0.1)' : '#f9f9f9',
                    },
                  }}
                >
                  <TableCell sx={{ fontWeight: 500 }}>{task.id}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {overdue && (
                        <Tooltip title={`${daysOverdue} days overdue`}>
                          <AlertCircle size={16} color="#f44336" />
                        </Tooltip>
                      )}
                      <Typography variant="body2">{task.title}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={task.status} />
                  </TableCell>
                  <TableCell>
                    <PriorityBadge priority={task.priority} />
                  </TableCell>
                  <TableCell>
                    {typeof task.responsible === 'object' && task.responsible ? (
                      <UserAvatar user={task.responsible} size="small" showName showTooltip />
                    ) : (
                      task.responsible || '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {typeof task.mentor === 'object' && task.mentor ? (
                      <UserAvatar user={task.mentor} size="small" showName showTooltip />
                    ) : (
                      task.mentor || '-'
                    )}
                  </TableCell>
                  <TableCell>
                    {typeof task.client === 'object' && task.client ? (
                      <UserAvatar user={task.client} size="small" showName showTooltip />
                    ) : (
                      task.client || '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <Typography
                      variant="body2"
                      sx={{
                        color: overdue ? '#f44336' : 'inherit',
                        fontWeight: overdue ? 600 : 400,
                      }}
                    >
                      {formatDate(task.dueDate)}
                      {overdue && (
                        <Typography variant="caption" sx={{ display: 'block', color: '#f44336' }}>
                          {daysOverdue}d overdue
                        </Typography>
                      )}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View">
                      <IconButton
                        size="small"
                        onClick={() => onView?.(task)}
                        sx={{ color: '#1e40af' }}
                      >
                        <Eye size={18} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Edit">
                      <IconButton
                        size="small"
                        onClick={() => onEdit?.(task)}
                        sx={{ color: '#1976d2' }}
                      >
                        <Edit size={18} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton
                        size="small"
                        onClick={() => onDelete?.(task)}
                        sx={{ color: '#d32f2f' }}
                      >
                        <Trash2 size={18} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={tasks.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          borderTop: '1px solid #e0e0e0',
          backgroundColor: '#f9f9f9',
        }}
      />
    </TableContainer>
  );
}

