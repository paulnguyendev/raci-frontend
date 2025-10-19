import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Divider,
} from '@mui/material';
import { ArrowLeft } from 'lucide-react';
import TaskHeader from '@/components/TaskDetail/TaskHeader';
import TaskMetadata from '@/components/TaskDetail/TaskMetadata';
import CommentsSection from '@/components/TaskDetail/CommentsSection';
import ActivityLog from '@/components/TaskDetail/ActivityLog';
import ActionButtons from '@/components/TaskDetail/ActionButtons';
import StatusChangeDialog from '@/components/TaskDetail/StatusChangeDialog';
import TaskFormDialog from '@/components/TaskForm/TaskFormDialog';
import { taskAPI } from '@/services/api';
import api from '@/services/api';

export default function TaskDetailPage() {
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusChangeDialogOpen, setStatusChangeDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  // Fetch task details
  useEffect(() => {
    if (!taskId) return;

    const fetchTask = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await taskAPI.getTask(parseInt(taskId));
        setTask(response.data.data || response.data);
      } catch (err: any) {
        console.error('Error fetching task:', err);
        setError(err.response?.data?.message || 'Failed to load task details');
      } finally {
        setLoading(false);
      }
    };

    fetchTask();
  }, [taskId]);

  const handleStatusChangeSuccess = async () => {
    // Refresh task data
    try {
      const response = await taskAPI.getTask(parseInt(taskId!));
      setTask(response.data.data || response.data);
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

  const handleEditSuccess = async () => {
    // Refresh task data after edit
    try {
      const response = await taskAPI.getTask(task.id);
      setTask(response.data.data || response.data);
    } catch (err: any) {
      console.error('Error refreshing task:', err);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', py: 3 }}>
      <Container maxWidth="md">
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
          <IconButton
            size="small"
            onClick={() => navigate(-1)}
            sx={{ color: '#666' }}
          >
            <ArrowLeft size={20} />
          </IconButton>
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            Task Details
          </Typography>
        </Box>

        {/* Content */}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : task ? (
          <Box
            sx={{
              bgcolor: 'white',
              borderRadius: 1,
              p: 3,
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            <TaskHeader task={task} />
            <Divider sx={{ my: 2 }} />

            <TaskMetadata task={task} />
            <Divider sx={{ my: 2 }} />

            <CommentsSection
              comments={task.comments || []}
              onAddComment={handleAddComment}
              taskId={task.id}
            />
            <Divider sx={{ my: 2 }} />

            <ActivityLog activities={task.activity_logs || task.activityLogs || []} />
            <Divider sx={{ my: 2 }} />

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
      </Container>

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
    </Box>
  );
}

