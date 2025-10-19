import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Alert,
  CircularProgress,
} from '@mui/material';
import StatusChangeForm from './StatusChangeForm';
import type { StatusChangeData } from '@/schemas/statusChangeSchema';
import { taskAPI } from '@/services/api';

interface StatusChangeDialogProps {
  open: boolean;
  task: any;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function StatusChangeDialog({
  open,
  task,
  onClose,
  onSuccess,
}: StatusChangeDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: StatusChangeData) => {
    try {
      setLoading(true);
      setError(null);

      // Prepare payload with status and optional comment
      const payload: any = {
        status: data.new_status,
      };

      // Add comment if provided
      if (data.comment?.trim()) {
        payload.comment = data.comment;
      }

      // Add reason if provided (for reopen)
      if (data.reason?.trim()) {
        payload.reason = data.reason;
      }

      // Call API to change status
      await taskAPI.setStatus(task.id, payload);

      // Call success callback
      onSuccess?.();
      onClose();
    } catch (err: any) {
      console.error('Error changing status:', err);
      setError(err.response?.data?.message || 'Failed to update task status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Change Task Status</DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
            <CircularProgress />
          </Box>
        ) : (
          <StatusChangeForm
            task={task}
            onSubmit={handleSubmit}
            onCancel={onClose}
            loading={loading}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

