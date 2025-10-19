import { useState, useEffect } from 'react';
import {
  Drawer,
  Button,
  Box,
  CircularProgress,
  Alert,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { X } from 'lucide-react';
import TaskFormComponent from './TaskFormComponent';
import { taskAPI, userAPI, contactAPI } from '@/services/api';
import type { TaskFormData } from '@/schemas/taskSchema';

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
}

interface Contact {
  id: number;
  display_name: string;
  channel: string;
}

interface TaskFormDialogProps {
  open: boolean;
  onClose: () => void;
  task?: any;
  onSuccess?: () => void;
}

export default function TaskFormDialog({
  open,
  onClose,
  task,
  onSuccess,
}: TaskFormDialogProps) {
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUserId = currentUser?.id ? Number(currentUser.id) : null;
  const [users, setUsers] = useState<User[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  // Fetch users and contacts
  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [usersRes, contactsRes] = await Promise.all([
          userAPI.getUsers(),
          contactAPI.getContacts(),
        ]);
        setUsers(usersRes.data.data || usersRes.data);
        setContacts(contactsRes.data.data || contactsRes.data);
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.response?.data?.message || 'Không thể tải dữ liệu');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [open]);

  const handleClose = () => {
    if (hasChanges) {
      setConfirmDialogOpen(true);
    } else {
      onClose();
      setHasChanges(false);
    }
  };

  const handleConfirmClose = () => {
    setConfirmDialogOpen(false);
    onClose();
    setHasChanges(false);
  };

  const handleSubmit = async (data: TaskFormData) => {
    try {
      setSubmitting(true);
      setSubmitError(null);

      // Convert string IDs to numbers
      const payload = {
        ...data,
        responsible_id: parseInt(data.responsible_id),
        consulted_id: data.consulted_id ? parseInt(data.consulted_id) : undefined,
        accountable_id: data.accountable_id ? parseInt(data.accountable_id) : undefined,
        accountable_contact_id: data.accountable_contact_id ? parseInt(data.accountable_contact_id) : undefined,
        informed_user_ids: data.informed_user_ids?.map(id => parseInt(id)) || [],
        estimated_effort: data.estimated_effort || null,
        depends_on: data.depends_on || [],
        acceptance_criteria: data.acceptance_criteria || null,
      };

      // Handle file uploads
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        selectedFiles.forEach((file) => {
          formData.append('files[]', file);
        });

        // Add other fields to FormData
        Object.entries(payload).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            // Only append non-empty arrays
            if (value.length > 0) {
              value.forEach((item, index) => {
                formData.append(`${key}[${index}]`, String(item));
              });
            }
          } else if (value !== undefined && value !== null) {
            formData.append(key, String(value));
          }
        });

        if (task) {
          await taskAPI.updateTask(task.id, formData);
        } else {
          await taskAPI.createTask(formData);
        }
      } else {
        if (task) {
          await taskAPI.updateTask(task.id, payload);
        } else {
          await taskAPI.createTask(payload);
        }
      }

      onSuccess?.();
      onClose();
      setHasChanges(false);
      setSelectedFiles([]);
    } catch (err: any) {
      console.error('Error submitting form:', err);
      setSubmitError(err.response?.data?.message || 'Lỗi khi lưu task');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '100%', sm: '600px', md: '700px' },
            display: 'flex',
            flexDirection: 'column',
          },
        }}
      >
        {/* Drawer Header */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 2,
            borderBottom: '1px solid #e0e0e0',
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {task ? 'Cập nhật Task' : 'Tạo Task Mới'}
          </Typography>
          <IconButton
            size="small"
            onClick={handleClose}
            disabled={submitting}
            sx={{ color: '#666' }}
          >
            <X size={20} />
          </IconButton>
        </Box>

        {/* Drawer Content */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 2,
          }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {submitError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {submitError}
            </Alert>
          )}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TaskFormComponent
              task={task}
              users={users}
              contacts={contacts}
              onSubmit={handleSubmit}
              isLoading={submitting}
              currentUserId={currentUserId}
              onChange={() => setHasChanges(true)}
              onFilesSelected={setSelectedFiles}
            />
          )}
        </Box>

        {/* Drawer Actions */}
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            p: 2,
            borderTop: '1px solid #e0e0e0',
            backgroundColor: '#f5f5f5',
          }}
        >
          <Button
            onClick={handleClose}
            disabled={submitting}
            sx={{ flex: 1 }}
          >
            Hủy
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              const form = document.querySelector('form');
              if (form) {
                form.dispatchEvent(new Event('submit', { bubbles: true }));
              }
            }}
            disabled={submitting}
            sx={{ flex: 1 }}
          >
            {submitting ? 'Đang lưu...' : 'Lưu'}
          </Button>
        </Box>
      </Drawer>

      {/* Confirmation Dialog for Unsaved Changes */}
      <Dialog
        open={confirmDialogOpen}
        onClose={() => setConfirmDialogOpen(false)}
      >
        <DialogTitle>Xác nhận</DialogTitle>
        <DialogContent>
          <Typography>
            Bạn có những thay đổi chưa lưu. Bạn có chắc chắn muốn đóng?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>
            Tiếp tục chỉnh sửa
          </Button>
          <Button
            onClick={handleConfirmClose}
            variant="contained"
            color="error"
          >
            Hủy bỏ thay đổi
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

