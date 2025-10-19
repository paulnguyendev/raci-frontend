import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  Button,
  CircularProgress,
  Typography,
  Stack,
} from '@mui/material';
import { statusChangeSchema } from '@/schemas/statusChangeSchema';
import type { StatusChangeData } from '@/schemas/statusChangeSchema';
import {
  statusLabels,
  getAvailableStatuses,
} from '@/constants/statusTransitions';
import StatusBadge from '../Dashboard/StatusBadge';

interface StatusChangeFormProps {
  task: any;
  onSubmit: (data: StatusChangeData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function StatusChangeForm({
  task,
  onSubmit,
  onCancel,
  loading = false,
}: StatusChangeFormProps) {
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<StatusChangeData>({
    resolver: zodResolver(statusChangeSchema),
    defaultValues: {
      new_status: undefined,
      reason: '',
      comment: '',
    },
  });

  const newStatus = watch('new_status');
  const availableStatuses = getAvailableStatuses(task.status);
  const isSubmittingForm = isSubmitting || loading;

  const handleFormSubmit = async (data: StatusChangeData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      console.error('Error submitting form:', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Current Status */}
      <Box>
        <Typography variant="caption" sx={{ color: '#666' }}>
          Current Status
        </Typography>
        <Box sx={{ mt: 1 }}>
          <StatusBadge status={task.status || 'todo'} />
        </Box>
      </Box>

      {/* Form */}
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* New Status Selection */}
          <Box>
            <Controller
              name="new_status"
              control={control}
              render={({ field }) => (
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                    New Status *
                  </Typography>
                  <Select
                    {...field}
                    fullWidth
                    size="small"
                    disabled={isSubmittingForm}
                    error={!!errors.new_status}
                  >
                    <MenuItem value="">Select new status</MenuItem>
                    {availableStatuses.map((status) => (
                      <MenuItem key={status} value={status}>
                        {statusLabels[status]}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.new_status && (
                    <Typography variant="caption" sx={{ color: '#d32f2f', display: 'block', mt: 0.5 }}>
                      {errors.new_status.message}
                    </Typography>
                  )}
                </Box>
              )}
            />
          </Box>

          {/* Reopen Reason */}
          {newStatus === 'reopen' && (
            <Box>
              <Controller
                name="reason"
                control={control}
                render={({ field }) => (
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                      Reason for Reopening *
                    </Typography>
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Explain why this task is being reopened..."
                      size="small"
                      disabled={isSubmittingForm}
                      error={!!errors.reason}
                      helperText={errors.reason?.message}
                    />
                  </Box>
                )}
              />
            </Box>
          )}

          {/* Review Comment */}
          {newStatus === 'review' && (
            <Box>
              <Controller
                name="comment"
                control={control}
                render={({ field }) => (
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                      Comment (Optional)
                    </Typography>
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Add a comment about this review..."
                      size="small"
                      disabled={isSubmittingForm}
                    />
                  </Box>
                )}
              />
            </Box>
          )}

          {/* Proof of Completion */}
          {newStatus === 'done' && (
            <Box>
              <Controller
                name="proof"
                control={control}
                render={({ field: { onChange } }) => (
                  <Box>
                    <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                      Proof of Completion (Optional)
                    </Typography>
                    <TextField
                      type="file"
                      fullWidth
                      size="small"
                      disabled={isSubmittingForm}
                      onChange={(e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        onChange(file);
                      }}
                      inputProps={{ accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png' }}
                    />
                  </Box>
                )}
              />
            </Box>
          )}

          {/* Action Buttons */}
          <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', mt: 2 }}>
            <Button
              variant="outlined"
              onClick={onCancel}
              disabled={isSubmittingForm}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={isSubmittingForm}
              startIcon={isSubmittingForm && <CircularProgress size={16} />}
            >
              {isSubmittingForm ? 'Updating...' : 'Update Status'}
            </Button>
          </Stack>
        </Box>
      </form>
    </Box>
  );
}

