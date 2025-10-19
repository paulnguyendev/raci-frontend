import { Box, Typography, Paper, Chip, Button, TextField, CircularProgress, Divider, Dialog, DialogTitle, DialogContent, DialogActions, IconButton } from '@mui/material';
import { MessageCircle, Plus, Download, X } from 'lucide-react';
import { useState } from 'react';
import { FileUploadComponent } from '@/components/FileUpload';

interface Comment {
  id: number;
  content: string;
  type: string;
  source: string;
  user?: { full_name: string };
  recorded_by?: string;
  external_meta?: any;
  attachments?: any[];
  created_at: string;
}

interface CommentsSectionProps {
  comments?: Comment[];
  onAddComment?: (content: string, files?: File[]) => Promise<void>;
  taskId?: number;
}

const commentTypeIcons: Record<string, string> = {
  question: '💬',
  answer: '✅',
  note: '📝',
  feedback: '💡',
  system: '⚙️',
};

const sourceColors: Record<string, string> = {
  internal: '#e3f2fd',
  external: '#e8f5e9',
};

export default function CommentsSection({
  comments = [],
  onAddComment,
  taskId,
}: CommentsSectionProps) {
  const [showAddComment, setShowAddComment] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<any>(null);

  const handlePreviewFile = (attachment: any) => {
    setPreviewFile(attachment);
    setPreviewOpen(true);
  };

  const handleDownloadFile = (attachment: any) => {
    const link = document.createElement('a');
    link.href = attachment.url;
    link.download = attachment.original_name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !onAddComment) return;

    try {
      setSubmitting(true);
      await onAddComment(newComment, selectedFiles);
      setNewComment('');
      setSelectedFiles([]);
      setShowAddComment(false);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ py: 2, borderBottom: '1px solid #e0e0e0' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <MessageCircle size={18} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Comments ({comments.length})
        </Typography>
      </Box>

      {/* Comments List */}
      {comments.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
          {comments.map((comment) => (
            <Paper
              key={comment.id}
              sx={{
                p: 1.5,
                backgroundColor: sourceColors[comment.source] || '#f5f5f5',
                border: '1px solid #e0e0e0',
              }}
            >
              {/* Comment Header */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontSize: '18px' }}>
                    {commentTypeIcons[comment.type] || '💬'}
                  </Typography>
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                      {comment.user?.full_name || comment.recorded_by || 'System'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#999', display: 'block' }}>
                      {formatDate(comment.created_at)}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={comment.source}
                  size="small"
                  variant="outlined"
                />
              </Box>

              {/* External Metadata */}
              {comment.external_meta && (
                <Box sx={{ mb: 1, p: 1, backgroundColor: 'rgba(0,0,0,0.02)', borderRadius: 1 }}>
                  <Typography variant="caption" sx={{ color: '#666' }}>
                    {comment.external_meta.channel && `Channel: ${comment.external_meta.channel}`}
                  </Typography>
                </Box>
              )}

              {/* Comment Content */}
              <Typography variant="body2" sx={{ color: '#333', lineHeight: 1.6, mb: 1 }}>
                {comment.content}
              </Typography>

              {/* Comment Attachments */}
              {(() => {
                // Get attachments from either comment.attachments or comment.external_meta.attachments
                const attachments = (comment.attachments && comment.attachments.length > 0)
                  ? comment.attachments
                  : (comment.external_meta?.attachments || []);

                return attachments && attachments.length > 0 ? (
                  <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid rgba(0,0,0,0.1)' }}>
                    <Typography variant="caption" sx={{ color: '#666', fontWeight: 500, display: 'block', mb: 0.5 }}>
                      Attachments ({attachments.length})
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      {attachments.map((attachment: any, idx: number) => (
                        <Box
                          key={idx}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            p: 0.75,
                            bgcolor: 'rgba(0,0,0,0.03)',
                            borderRadius: 0.5,
                          }}
                        >
                          <Typography
                            variant="caption"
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
                            onClick={() => handlePreviewFile(attachment)}
                          >
                            {attachment.original_name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: '#999', mx: 0.5 }}>
                            {(attachment.size / 1024).toFixed(1)} KB
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => handleDownloadFile(attachment)}
                            sx={{ p: 0.25 }}
                            title="Download"
                          >
                            <Download size={14} />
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
      ) : (
        <Typography variant="body2" sx={{ color: '#999', py: 2 }}>
          No comments yet
        </Typography>
      )}

      {/* Add Comment Section */}
      {onAddComment && (
        <Box>
          {!showAddComment ? (
            <Button
              size="small"
              startIcon={<Plus size={16} />}
              onClick={() => setShowAddComment(true)}
            >
              Add Comment
            </Button>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <TextField
                fullWidth
                multiline
                rows={3}
                placeholder="Write a comment... (Paste screenshot with Ctrl+V)"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onPaste={(e) => {
                  const items = e.clipboardData?.items;
                  if (!items) return;

                  for (let i = 0; i < items.length; i++) {
                    if (items[i].type.indexOf('image') !== -1) {
                      e.preventDefault();
                      const blob = items[i].getAsFile();
                      if (blob) {
                        const file = Object.assign(blob, {
                          name: `screenshot-${Date.now()}.png`,
                          lastModified: Date.now(),
                        }) as any as File;
                        setSelectedFiles((prev) => [...prev, file]);
                      }
                    }
                  }
                }}
                size="small"
                disabled={submitting}
              />

              <Divider sx={{ my: 1 }} />

              <Typography variant="caption" sx={{ fontWeight: 600, mb: 1 }}>
                Attach files (optional)
              </Typography>
              <FileUploadComponent
                maxFiles={3}
                maxSize={5 * 1024 * 1024}
                acceptedTypes={['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'png', 'txt', 'zip']}
                onFilesSelected={setSelectedFiles}
                onError={() => {}}
                disabled={submitting}
              />

              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button
                  size="small"
                  onClick={() => {
                    setShowAddComment(false);
                    setNewComment('');
                    setSelectedFiles([]);
                  }}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  onClick={handleSubmitComment}
                  disabled={!newComment.trim() || submitting}
                  startIcon={submitting && <CircularProgress size={16} />}
                >
                  {submitting ? 'Posting...' : 'Post'}
                </Button>
              </Box>
            </Box>
          )}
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
          {previewFile && taskId ? (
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
          ) : (
            <Box sx={{ p: 2, bgcolor: '#f5f5f5', borderRadius: 1, textAlign: 'center' }}>
              <Typography variant="body2" color="textSecondary">
                Unable to load preview
              </Typography>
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

