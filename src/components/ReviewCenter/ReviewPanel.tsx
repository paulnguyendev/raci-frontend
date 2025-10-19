import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Divider,
  Chip,
  Stack,
  Paper,
} from '@mui/material';
import { CheckCircle, AlertCircle, SkipForward, ArrowLeft, MessageCircle, Download } from 'lucide-react';
import { taskAPI } from '@/services/api';
import { FileUploadComponent } from '@/components/FileUpload';
import { IconButton } from '@mui/material';

interface ReviewPanelProps {
  open: boolean;
  task: any;
  onClose: () => void;
  onSuccess: () => void;
}

type ReviewAction = 'approve' | 'request_fix' | 'bypass' | null;

export default function ReviewPanel({
  open,
  task,
  onClose,
  onSuccess,
}: ReviewPanelProps) {
  const [selectedAction, setSelectedAction] = useState<ReviewAction>(null);
  const [comment, setComment] = useState('');
  const [bypassReason, setBypassReason] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmitReview = async () => {
    if (!selectedAction) return;

    try {
      setLoading(true);
      setError(null);

      // Use FormData if files are present
      let payload: any;

      if (selectedFiles.length > 0) {
        payload = new FormData();
        payload.append('action', selectedAction);
        payload.append('mentor_comment', comment);

        if (selectedAction === 'bypass') {
          payload.append('bypass_reason', bypassReason);
        }

        // Add files
        selectedFiles.forEach((file) => {
          payload.append('files[]', file);
        });
      } else {
        payload = {
          action: selectedAction,
          mentor_comment: comment,
        };

        if (selectedAction === 'bypass') {
          payload.bypass_reason = bypassReason;
        }
      }

      await taskAPI.reviewTask(task.id, payload);
      onSuccess();
    } catch (err: any) {
      console.error('Error submitting review:', err);
      setError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedAction(null);
    setComment('');
    setBypassReason('');
    setSelectedFiles([]);
    setError(null);
    onClose();
  };

  const handleBackToActions = () => {
    setSelectedAction(null);
    setComment('');
    setBypassReason('');
    setSelectedFiles([]);
    setError(null);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">Review Task</Typography>
          <Chip label={`#${task.id}`} size="small" />
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Task Info */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            Task Details
          </Typography>
          <Box sx={{ backgroundColor: '#f5f5f5', p: 2, borderRadius: 1 }}>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Title:</strong> {task.title}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Developer:</strong> {task.responsible?.full_name || 'N/A'}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              <strong>Status:</strong> {task.status}
            </Typography>
            <Typography variant="body2">
              <strong>Due Date:</strong> {task.due_date ? formatDate(task.due_date) : 'N/A'}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Comments History */}
        {task.comments && task.comments.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
              <MessageCircle size={18} />
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                Comments ({task.comments.length})
              </Typography>
            </Box>
            <Box sx={{
              maxHeight: '300px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column-reverse',
              gap: 1,
              pr: 1,
            }}>
              {task.comments.map((c: any) => (
                <Paper
                  key={c.id}
                  sx={{
                    p: 1.5,
                    backgroundColor: c.type === 'feedback' ? '#fff3e0' : '#f5f5f5',
                    border: '1px solid #e0e0e0',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {c.user?.full_name || c.recorded_by || 'System'}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#999', display: 'block', fontSize: '0.7rem' }}>
                        {new Date(c.created_at).toLocaleDateString('vi-VN', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                      {c.user?.email && (
                        <Typography variant="caption" sx={{ color: '#666', display: 'block', fontSize: '0.65rem' }}>
                          {c.user.email}
                        </Typography>
                      )}
                    </Box>
                    <Chip
                      label={c.type}
                      size="small"
                      variant="outlined"
                      sx={{ height: '20px', fontSize: '0.7rem' }}
                    />
                  </Box>
                  <Typography variant="caption" sx={{ color: '#333', lineHeight: 1.5, display: 'block', mb: 0.5 }}>
                    {c.content}
                  </Typography>

                  {/* Show attachments from external_meta or attachments */}
                  {(() => {
                    const attachments = (c.attachments && c.attachments.length > 0)
                      ? c.attachments
                      : (c.external_meta?.attachments || []);

                    return attachments && attachments.length > 0 ? (
                      <Box sx={{ mt: 0.5, pt: 0.5, borderTop: '1px solid rgba(0,0,0,0.1)' }}>
                        <Typography variant="caption" sx={{ color: '#666', fontSize: '0.65rem', display: 'block', mb: 0.25 }}>
                          📎 {attachments.length} file(s)
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {attachments.map((att: any, idx: number) => (
                            <Box
                              key={idx}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 0.25,
                                p: 0.5,
                                bgcolor: 'rgba(0,0,0,0.05)',
                                borderRadius: 0.5,
                              }}
                            >
                              <Typography variant="caption" sx={{ fontSize: '0.65rem', color: '#0066cc' }}>
                                {att.original_name}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => {
                                  const link = document.createElement('a');
                                  link.href = att.url || `/api/tasks/files/${att.id}/download`;
                                  link.download = att.original_name;
                                  document.body.appendChild(link);
                                  link.click();
                                  document.body.removeChild(link);
                                }}
                                sx={{ p: 0, minWidth: 'auto' }}
                                title="Download"
                              >
                                <Download size={12} />
                              </IconButton>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    ) : null;
                  })()}
                </Paper>
              ))}
            </Box>
          </Box>
        )}

        <Divider sx={{ my: 2 }} />

        {/* Action Selection or Comment Input */}
        {!selectedAction ? (
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
              Choose your review action:
            </Typography>
            <Stack spacing={1.5}>
              <Paper
                onClick={() => setSelectedAction('approve')}
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  border: '2px solid #e0e0e0',
                  borderRadius: 1,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#4caf50',
                    backgroundColor: '#f1f8e9',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CheckCircle size={24} style={{ color: '#4caf50' }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      ✅ Approve
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Task is ready for client approval
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666', display: 'block', fontSize: '0.7rem', mt: 0.5 }}>
                      By: {task.consulted?.full_name || 'Mentor'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              <Paper
                onClick={() => setSelectedAction('request_fix')}
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  border: '2px solid #e0e0e0',
                  borderRadius: 1,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#ff9800',
                    backgroundColor: '#fff3e0',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <AlertCircle size={24} style={{ color: '#ff9800' }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      ✏️ Request Fix
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Developer needs to make changes
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666', display: 'block', fontSize: '0.7rem', mt: 0.5 }}>
                      By: {task.consulted?.full_name || 'Mentor'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>

              <Paper
                onClick={() => setSelectedAction('bypass')}
                sx={{
                  p: 2,
                  cursor: 'pointer',
                  border: '2px solid #e0e0e0',
                  borderRadius: 1,
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#2196f3',
                    backgroundColor: '#e3f2fd',
                  },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <SkipForward size={24} style={{ color: '#2196f3' }} />
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      ⏩ Bypass
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Skip review and move to approval
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666', display: 'block', fontSize: '0.7rem', mt: 0.5 }}>
                      By: {task.consulted?.full_name || 'Mentor'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Stack>
          </Box>
        ) : (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
              <Button
                size="small"
                startIcon={<ArrowLeft size={16} />}
                onClick={handleBackToActions}
                disabled={loading}
              >
                Back
              </Button>
              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                {selectedAction === 'approve' && '✅ Approve Task'}
                {selectedAction === 'request_fix' && '✏️ Request Fix'}
                {selectedAction === 'bypass' && '⏩ Bypass Review'}
              </Typography>
            </Box>

            <TextField
              fullWidth
              multiline
              rows={4}
              placeholder={
                selectedAction === 'bypass'
                  ? 'Why are you bypassing this review?'
                  : 'Enter your feedback or comments...'
              }
              value={selectedAction === 'bypass' ? bypassReason : comment}
              onChange={(e) => {
                if (selectedAction === 'bypass') {
                  setBypassReason(e.target.value);
                } else {
                  setComment(e.target.value);
                }
              }}
              disabled={loading}
              sx={{ mb: 2 }}
            />

            <Divider sx={{ my: 2 }} />

            <Typography variant="caption" sx={{ fontWeight: 600, mb: 1, display: 'block' }}>
              Attach evidence files (optional)
            </Typography>
            <FileUploadComponent
              maxFiles={5}
              maxSize={10 * 1024 * 1024}
              acceptedTypes={['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'png', 'jpeg', 'gif', 'txt', 'zip']}
              onFilesSelected={(files) => setSelectedFiles(files)}
              onError={(errors) => setError(errors.join(', '))}
              disabled={loading}
            />
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>

        {selectedAction && (
          <Button
            variant="contained"
            color="primary"
            onClick={handleSubmitReview}
            disabled={
              loading ||
              (selectedAction === 'bypass' ? !bypassReason.trim() : !comment.trim())
            }
            startIcon={loading ? <CircularProgress size={20} /> : undefined}
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

