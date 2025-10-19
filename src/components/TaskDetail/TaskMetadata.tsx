import { Box, Typography, Chip, Stack, Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton } from '@mui/material';
import { Download, X } from 'lucide-react';
import { useState } from 'react';
import StatusBadge from '../Dashboard/StatusBadge';
import PriorityBadge from '../Dashboard/PriorityBadge';
import UserAvatar from '@/components/UserAvatar/UserAvatar';

interface TaskMetadataProps {
  task: any;
}

export default function TaskMetadata({ task }: TaskMetadataProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<any>(null);

  const handlePreviewFile = (attachment: any) => {
    setPreviewFile(attachment);
    setPreviewOpen(true);
  };

  const handleDownloadFile = (attachment: any) => {
    const link = document.createElement('a');
    link.href = `/api/tasks/${task.id}/files/${attachment.id}/download`;
    link.download = attachment.original_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (date: string) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  // Get user names from informed_user_ids
  // Since API only returns IDs, we'll display them with a note
  const getInformedUserNames = () => {
    if (!task.informed_user_ids || task.informed_user_ids.length === 0) {
      return [];
    }
    // If we have informed_users relationship, use it; otherwise show IDs
    if (task.informed_users && Array.isArray(task.informed_users)) {
      return task.informed_users.map((user: any) => user.full_name);
    }
    // Fallback: show user IDs
    return task.informed_user_ids.map((id: number) => `User #${id}`);
  };

  const MetadataRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #f0f0f0' }}>
      <Typography variant="body2" sx={{ fontWeight: 500, color: '#666' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ color: '#333' }}>
        {value}
      </Typography>
    </Box>
  );

  return (
    <Box sx={{ py: 2, borderBottom: '1px solid #e0e0e0' }}>
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
        Task Details
      </Typography>

      {/* Dates */}
      <MetadataRow label="Start Date" value={task.start_date ? formatDate(task.start_date) : 'N/A'} />
      <MetadataRow label="Due Date" value={task.due_date ? formatDate(task.due_date) : 'N/A'} />
      {task.completed_at && (
        <MetadataRow label="Completed Date" value={formatDate(task.completed_at)} />
      )}

      {/* Assignments */}
      <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
        <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
          Responsible (R)
        </Typography>
        {task.responsible ? (
          <UserAvatar user={task.responsible} size="medium" showName showTooltip />
        ) : (
          <Typography variant="body2">N/A</Typography>
        )}
      </Box>
      {task.consulted && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Consulted (C)
          </Typography>
          <UserAvatar user={task.consulted} size="medium" showName showTooltip />
        </Box>
      )}
      {task.accountable && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Accountable (A)
          </Typography>
          <UserAvatar user={task.accountable} size="medium" showName showTooltip />
        </Box>
      )}
      {task.accountableContact && (
        <MetadataRow
          label="Accountable Contact"
          value={task.accountableContact.display_name}
        />
      )}

      {/* Informed Users */}
      {task.informed_user_ids && task.informed_user_ids.length > 0 && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Informed (I)
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
            {getInformedUserNames().map((name: string, idx: number) => (
              <Chip
                key={idx}
                label={name}
                size="small"
                variant="outlined"
              />
            ))}
          </Stack>
        </Box>
      )}

      {/* Status and Priority Badges */}
      <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
        <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
          Status & Priority
        </Typography>
        <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
          {task.status && <StatusBadge status={task.status || 'todo'} />}
          {task.priority && <PriorityBadge priority={task.priority || 'medium'} />}
        </Stack>
      </Box>

      {/* Estimated Effort */}
      {task.estimated_effort && (
        <MetadataRow
          label="Estimated Effort"
          value={`${task.estimated_effort} giờ`}
        />
      )}

      {/* Acceptance Criteria */}
      {task.acceptance_criteria && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Tiêu chí chấp nhận
          </Typography>
          <Typography variant="body2" sx={{ color: '#333', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
            {task.acceptance_criteria}
          </Typography>
        </Box>
      )}

      {/* Dependencies */}
      {task.depends_on && task.depends_on.length > 0 && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Phụ thuộc vào
          </Typography>
          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
            {task.depends_on.map((taskId: number, idx: number) => (
              <Chip
                key={idx}
                label={`Task #${taskId}`}
                size="small"
                variant="outlined"
              />
            ))}
          </Stack>
        </Box>
      )}

      {/* Created By */}
      {task.created_by && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Created By
          </Typography>
          <UserAvatar user={task.created_by} size="medium" showName showTooltip />
        </Box>
      )}

      {/* Attachments */}
      {task.attachments && task.attachments.length > 0 && (
        <Box sx={{ py: 1, borderBottom: '1px solid #f0f0f0' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: '#666', mb: 1 }}>
            Tệp đính kèm ({task.attachments.length})
          </Typography>
          <Stack spacing={0.5}>
            {task.attachments.map((attachment: any, idx: number) => (
              <Box
                key={idx}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 1,
                  bgcolor: '#f5f5f5',
                  borderRadius: 1,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: '#0066cc',
                    cursor: 'pointer',
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                    flex: 1,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                  component="span"
                  onClick={() => handlePreviewFile(attachment)}
                >
                  {attachment.original_name}
                </Typography>
                <Typography variant="caption" sx={{ color: '#999', mx: 1 }}>
                  {(attachment.size / 1024).toFixed(1)} KB
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => handleDownloadFile(attachment)}
                  sx={{ ml: 1 }}
                  title="Download"
                >
                  <Download size={16} />
                </IconButton>
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      {/* File Preview Dialog */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {previewFile?.original_name}
          <IconButton onClick={() => setPreviewOpen(false)} size="small">
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          {previewFile && (
            <Box sx={{ py: 2 }}>
              {previewFile.mime_type?.startsWith('image/') ? (
                <Box
                  component="img"
                  src={previewFile.url}
                  sx={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
                  onError={(e) => {
                    console.error('Image load error:', e);
                  }}
                />
              ) : previewFile.mime_type === 'application/pdf' ? (
                <Box
                  component="embed"
                  src={previewFile.url}
                  type="application/pdf"
                  sx={{ width: '100%', height: '500px', border: 'none' }}
                />
              ) : ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(previewFile.mime_type) ? (
                <Box
                  component="iframe"
                  src={`https://docs.google.com/gview?url=${encodeURIComponent(previewFile.url)}&embedded=true`}
                  sx={{ width: '100%', height: '500px', border: 'none' }}
                />
              ) : previewFile.mime_type === 'text/plain' ? (
                <Box
                  component="iframe"
                  src={previewFile.url}
                  sx={{ width: '100%', height: '500px', border: 'none' }}
                />
              ) : (
                <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 1, textAlign: 'center' }}>
                  <Typography variant="body2" color="textSecondary">
                    Preview not available for this file type
                  </Typography>
                  <Typography variant="caption" color="textSecondary" display="block" sx={{ mt: 1 }}>
                    File type: {previewFile.mime_type}
                  </Typography>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => handleDownloadFile(previewFile)} startIcon={<Download size={16} />}>
            Download
          </Button>
          <Button onClick={() => setPreviewOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

