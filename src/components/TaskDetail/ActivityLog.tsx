import { Box, Typography, Paper, Collapse, IconButton } from '@mui/material';
import { History, ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface ActivityLog {
  id: number;
  action: string;
  user?: { full_name: string };
  old_value?: any;
  new_value?: any;
  created_at: string;
}

interface ActivityLogProps {
  activities?: ActivityLog[];
}

const activityLabels: Record<string, string> = {
  create: 'Task created',
  update: 'Task updated',
  status_change: 'Status changed',
  assign_change: 'Assignment changed',
  comment: 'Comment added',
  approve: 'Task approved',
  reopen: 'Task reopened',
  request_fix: 'Requested fix',
  bypass: 'Bypassed review',
  auto_approve_review: 'Auto-approved',
};

const activityIcons: Record<string, string> = {
  create: '✨',
  update: '✏️',
  status_change: '🔄',
  assign_change: '👤',
  comment: '💬',
  approve: '✅',
  reopen: '🔓',
  auto_approve_review: '⚙️',
};

export default function ActivityLog({ activities = [] }: ActivityLogProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getChangedFields = (oldValue: any, newValue: any) => {
    if (!oldValue || !newValue) return [];

    const changes: Array<{ field: string; old: string; new: string }> = [];
    const allKeys = new Set([...Object.keys(oldValue || {}), ...Object.keys(newValue || {})]);

    allKeys.forEach((key) => {
      if (oldValue[key] !== newValue[key]) {
        changes.push({
          field: key,
          old: String(oldValue[key] || 'N/A'),
          new: String(newValue[key] || 'N/A'),
        });
      }
    });

    return changes;
  };

  return (
    <Box sx={{ py: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <History size={18} />
        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
          Activity Log ({activities.length})
        </Typography>
      </Box>

      {activities.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {activities.map((activity) => {
            const isExpanded = expandedId === activity.id;
            const changes = getChangedFields(activity.old_value, activity.new_value);

            return (
              <Paper
                key={activity.id}
                sx={{
                  p: 1.5,
                  backgroundColor: '#f9f9f9',
                  border: '1px solid #e0e0e0',
                }}
              >
                {/* Activity Header */}
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: changes.length > 0 ? 'pointer' : 'default',
                  }}
                  onClick={() => {
                    if (changes.length > 0) {
                      setExpandedId(isExpanded ? null : activity.id);
                    }
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                    <Typography variant="caption" sx={{ fontSize: '18px' }}>
                      {activityIcons[activity.action] || '📋'}
                    </Typography>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        {activityLabels[activity.action] || activity.action}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#999', display: 'block' }}>
                        by {activity.user?.full_name || 'System'} • {formatDate(activity.created_at)}
                      </Typography>
                    </Box>
                  </Box>
                  {changes.length > 0 && (
                    <IconButton
                      size="small"
                      sx={{
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s',
                      }}
                    >
                      <ChevronDown size={16} />
                    </IconButton>
                  )}
                </Box>

                {/* Activity Details */}
                {changes.length > 0 && (
                  <Collapse in={isExpanded}>
                    <Box sx={{ mt: 1.5, pt: 1.5, borderTop: '1px solid #e0e0e0' }}>
                      {changes.map((change, idx) => (
                        <Box key={idx} sx={{ mb: 1, fontSize: '12px' }}>
                          <Typography variant="caption" sx={{ fontWeight: 600, color: '#666' }}>
                            {change.field}:
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                backgroundColor: '#ffebee',
                                p: '2px 6px',
                                borderRadius: '3px',
                                color: '#c62828',
                              }}
                            >
                              {change.old}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#999' }}>
                              →
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                backgroundColor: '#e8f5e9',
                                p: '2px 6px',
                                borderRadius: '3px',
                                color: '#2e7d32',
                              }}
                            >
                              {change.new}
                            </Typography>
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Collapse>
                )}
              </Paper>
            );
          })}
        </Box>
      ) : (
        <Typography variant="body2" sx={{ color: '#999', py: 2 }}>
          No activity yet
        </Typography>
      )}
    </Box>
  );
}

