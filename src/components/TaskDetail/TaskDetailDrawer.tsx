import { useState, useEffect } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Alert,
} from '@mui/material';
import { X, ExternalLink } from 'lucide-react';
import TaskHeader from './TaskHeader';
import TaskMetadata from './TaskMetadata';
import CommentsSection from './CommentsSection';
import ActivityLog from './ActivityLog';
import ActionButtons from './ActionButtons';
import StatusChangeDialog from './StatusChangeDialog';
import TaskFormDialog from '../TaskForm/TaskFormDialog';
import { taskAPI } from '@/services/api';
import api from '@/services/api';

interface TaskDetailDrawerProps {
  open: boolean;
  taskId?: number;
  onClose: () => void;
  onEdit?: () => void;
  onRefresh?: () => void;
}

export default function TaskDetailDrawer({
  open,
  taskId,
  onClose,
  onEdit,
  onRefresh,
}: TaskDetailDrawerProps) {
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusChangeDialogOpen, setStatusChangeDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  // Fetch task details
  useEffect(() => {
    if (!open || !taskId) return;

    const fetchTask = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await taskAPI.getTask(taskId);
        setTask(response.data.data || response.data);
      } catch (err: any) {
        console.error('Error fetching task:', err);
        setError(err.response?.data?.message || 'Failed to load task details');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [open, taskId]);

  const handleStatusChangeSuccess = async () => {
    // Refresh task data
    try {
      const response = await taskAPI.getTask(task.id);
      setTask(response.data.data || response.data);

      // Notify parent to refresh list
      onRefresh?.();
    } catch (err: any) {
      console.error('Error refreshing task:', err);
    }
  };

  const handleAddComment = async (content: string, files?: File[]) => {
    if (!task) return;

    try {
      setActionLoading(true);

      if (files && files.length > 0) {
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('content', content);
        formData.append('type', 'note');
        formData.append('source', 'internal');
        files.forEach((file) => {
          formData.append('files[]', file);
        });

        await api.post(`/tasks/${task.id}/comments`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      } else {
        await taskAPI.addComment(task.id, { content, type: 'note', source: 'internal' });
      }

      // Refresh the task to get updated comments
      const response = await taskAPI.getTask(task.id);
      setTask(response.data.data || response.data);
    } catch (err: any) {
      console.error('Error adding comment:', err);
      setError(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenInNewTab = () => {
    if (taskId) {
      window.open(`/tasks/${taskId}`, '_blank');
    }
  };

  const handleEditSuccess = async () => {
    // Refresh task data after edit
    try {
      const response = await taskAPI.getTask(task.id);
      setTask(response.data.data || response.data);

      // Notify parent to refresh list
      onRefresh?.();
    } catch (err: any) {
      console.error('Error refreshing task:', err);
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100%', sm: '100%', md: '500px' },
          maxWidth: '100%',
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2, borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Task Details
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={handleOpenInNewTab} title="Open in new tab">
              <ExternalLink size={20} />
            </IconButton>
            <IconButton size="small" onClick={onClose}>
              <X size={20} />
            </IconButton>
          </Box>
        </Box>

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error">{error}</Alert>
          ) : task ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TaskHeader task={task} onEdit={onEdit} />
              <TaskMetadata task={task} />
              <CommentsSection
                comments={task.comments || []}
                onAddComment={handleAddComment}
              />
              <ActivityLog activities={task.activity_logs || task.activityLogs || []} />
              <ActionButtons
                task={task}
                onEdit={() => setEditDialogOpen(true)}
                onStatusChangeClick={() => setStatusChangeDialogOpen(true)}
                loading={actionLoading}
              />
            </Box>
          ) : (
            <Alert severity="info">No task data available</Alert>
          )}
        </Box>
      </Box>

      {/* Status Change Dialog */}
      {task && (
        <StatusChangeDialog
          open={statusChangeDialogOpen}
          task={task}
          onClose={() => setStatusChangeDialogOpen(false)}
          onSuccess={handleStatusChangeSuccess}
        />
      )}

      {/* Edit Task Dialog */}
      {task && (
        <TaskFormDialog
          open={editDialogOpen}
          task={task}
          onClose={() => setEditDialogOpen(false)}
          onSuccess={handleEditSuccess}
        />
      )}
    </Drawer>
  );
}

