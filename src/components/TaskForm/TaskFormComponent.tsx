import { useForm, Controller } from 'react-hook-form';
import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { taskSchema } from '@/schemas/taskSchema';
import type { TaskFormData } from '@/schemas/taskSchema';
import {
  Box,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  FormHelperText,
  CircularProgress,
  Autocomplete,
  Chip,
  Divider,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { vi } from 'date-fns/locale';
import { FileUploadComponent } from '@/components/FileUpload';
import RichTextEditor from '@/components/RichTextEditor/RichTextEditor';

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

interface TaskFormComponentProps {
  task?: any;
  users: User[];
  contacts: Contact[];
  onSubmit: (data: TaskFormData) => Promise<void>;
  isLoading?: boolean;
  currentUserId?: number | null;
  onChange?: () => void;
  onFilesSelected?: (files: File[]) => void;
}

export default function TaskFormComponent({
  task,
  users,
  contacts,
  onSubmit,
  isLoading = false,
  currentUserId,
  onChange,
  onFilesSelected,
}: TaskFormComponentProps) {
  const handleFilesSelected = (files: File[]) => {
    onFilesSelected?.(files);
  };

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: (task ? {
      title: task.title || '',
      description: task.description || '',
      status: task.status || 'todo',
      priority: task.priority || 'medium',
      start_date: task.start_date ? task.start_date.split('T')[0] : '',
      due_date: task.due_date ? task.due_date.split('T')[0] : '',
      responsible_id: task.responsible_id?.toString() || '',
      consulted_id: task.consulted_id?.toString() || '',
      accountable_id: task.accountable_id?.toString() || '',
      accountable_contact_id: task.accountable_contact_id?.toString() || '',
      informed_user_ids: (task.informed_user_ids || []).map((id: number | string) => id.toString()),
      estimated_effort: task.estimated_effort || undefined,
      depends_on: task.depends_on || [],
      acceptance_criteria: task.acceptance_criteria || '',
    } : {
      title: '',
      description: '',
      status: 'todo' as const,
      priority: 'medium' as const,
      start_date: '',
      due_date: '',
      responsible_id: '',
      consulted_id: '',
      accountable_id: '',
      accountable_contact_id: '',
      informed_user_ids: [],
      estimated_effort: undefined,
      depends_on: [],
      acceptance_criteria: '',
    }) as TaskFormData,
  });

  // Set default responsible_id when currentUserId is available and not editing
  useEffect(() => {
    if (!task && currentUserId) {
      setValue('responsible_id', currentUserId.toString());
    }
  }, [currentUserId, task, setValue]);

  // Watch for form changes
  const formValues = watch();
  useEffect(() => {
    onChange?.();
  }, [formValues, onChange]);

  const informedUserIds = watch('informed_user_ids');

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={vi}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <TextField
        fullWidth
        label="Tiêu đề *"
        placeholder="Nhập tiêu đề task"
        {...register('title')}
        error={!!errors.title}
        helperText={errors.title?.message}
        disabled={isSubmitting || isLoading}
      />

      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <RichTextEditor
            value={field.value}
            onChange={field.onChange}
            error={!!errors.description}
            helperText={errors.description?.message}
            disabled={isSubmitting || isLoading}
            maxLength={2000}
            label="Mô tả"
          />
        )}
      />

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Box>
          <FormControl fullWidth error={!!errors.status}>
            <InputLabel>Trạng thái *</InputLabel>
            <Select
              {...register('status')}
              label="Trạng thái *"
              disabled={isSubmitting || isLoading}
            >
              <MenuItem value="todo">Cần làm</MenuItem>
              <MenuItem value="doing">Đang làm</MenuItem>
              <MenuItem value="review">Chờ review</MenuItem>
              <MenuItem value="approval">Chờ duyệt</MenuItem>
              <MenuItem value="reopen">Mở lại</MenuItem>
              <MenuItem value="done">Hoàn thành</MenuItem>
            </Select>
            {errors.status && <FormHelperText>{errors.status.message}</FormHelperText>}
          </FormControl>
        </Box>

        <Box>
          <FormControl fullWidth error={!!errors.priority}>
            <InputLabel>Mức độ ưu tiên *</InputLabel>
            <Select
              {...register('priority')}
              label="Mức độ ưu tiên *"
              disabled={isSubmitting || isLoading}
            >
              <MenuItem value="low">Thấp</MenuItem>
              <MenuItem value="medium">Trung bình</MenuItem>
              <MenuItem value="high">Cao</MenuItem>
              <MenuItem value="urgent">Khẩn cấp</MenuItem>
            </Select>
            {errors.priority && <FormHelperText>{errors.priority.message}</FormHelperText>}
          </FormControl>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Controller
          name="start_date"
          control={control}
          render={({ field }) => (
            <DatePicker
              label="Ngày bắt đầu"
              value={field.value ? new Date(field.value) : null}
              onChange={(date) => {
                field.onChange(date ? date.toISOString().split('T')[0] : '');
              }}
              disabled={isSubmitting || isLoading}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!errors.start_date,
                  helperText: errors.start_date?.message,
                },
              }}
            />
          )}
        />

        <Controller
          name="due_date"
          control={control}
          render={({ field }) => (
            <DatePicker
              label="Ngày hạn chót *"
              value={field.value ? new Date(field.value) : null}
              onChange={(date) => {
                field.onChange(date ? date.toISOString().split('T')[0] : '');
              }}
              disabled={isSubmitting || isLoading}
              slotProps={{
                textField: {
                  fullWidth: true,
                  error: !!errors.due_date,
                  helperText: errors.due_date?.message,
                },
              }}
            />
          )}
        />
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Box>
          <FormControl fullWidth error={!!errors.responsible_id}>
            <InputLabel>Người chịu trách nhiệm *</InputLabel>
            <Select
              {...register('responsible_id')}
              label="Người chịu trách nhiệm *"
              disabled={isSubmitting || isLoading}
            >
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id.toString()}>
                  {user.full_name}
                </MenuItem>
              ))}
            </Select>
            {errors.responsible_id && <FormHelperText>{errors.responsible_id.message}</FormHelperText>}
          </FormControl>
        </Box>

        <Box>
          <FormControl fullWidth error={!!errors.consulted_id}>
            <InputLabel>Người tư vấn (Mentor)</InputLabel>
            <Select
              {...register('consulted_id')}
              label="Người tư vấn (Mentor)"
              disabled={isSubmitting || isLoading}
            >
              <MenuItem value="">Không chọn</MenuItem>
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id.toString()}>
                  {user.full_name}
                </MenuItem>
              ))}
            </Select>
            {errors.consulted_id && <FormHelperText>{errors.consulted_id.message}</FormHelperText>}
          </FormControl>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Box>
          <FormControl fullWidth error={!!errors.accountable_id}>
            <InputLabel>Người phê duyệt (User)</InputLabel>
            <Select
              {...register('accountable_id')}
              label="Người phê duyệt (User)"
              disabled={isSubmitting || isLoading}
            >
              <MenuItem value="">Không chọn</MenuItem>
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id.toString()}>
                  {user.full_name}
                </MenuItem>
              ))}
            </Select>
            {errors.accountable_id && <FormHelperText>{errors.accountable_id.message}</FormHelperText>}
          </FormControl>
        </Box>

        <Box>
          <FormControl fullWidth error={!!errors.accountable_contact_id}>
            <InputLabel>Người phê duyệt (Contact)</InputLabel>
            <Select
              {...register('accountable_contact_id')}
              label="Người phê duyệt (Contact)"
              disabled={isSubmitting || isLoading}
            >
              <MenuItem value="">Không chọn</MenuItem>
              {contacts.map((contact) => (
                <MenuItem key={contact.id} value={contact.id.toString()}>
                  {contact.display_name}
                </MenuItem>
              ))}
            </Select>
            {errors.accountable_contact_id && <FormHelperText>{errors.accountable_contact_id.message}</FormHelperText>}
          </FormControl>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
        <Box>
          <TextField
            fullWidth
            label="Nỗ lực ước tính (giờ)"
            type="number"
            placeholder="Nhập số giờ"
            {...register('estimated_effort', { valueAsNumber: true })}
            inputProps={{ min: 0, max: 999 }}
            error={!!errors.estimated_effort}
            helperText={errors.estimated_effort?.message || 'Nhập số giờ cần thiết để hoàn thành task'}
            disabled={isSubmitting || isLoading}
          />
        </Box>
      </Box>

      <TextField
        fullWidth
        label="Tiêu chí chấp nhận"
        placeholder="Nhập tiêu chí chấp nhận cho task"
        multiline
        rows={4}
        {...register('acceptance_criteria')}
        error={!!errors.acceptance_criteria}
        helperText={errors.acceptance_criteria?.message}
        disabled={isSubmitting || isLoading}
      />

      <Controller
        name="informed_user_ids"
        control={control}
        render={({ field }) => {
          const selectedUsers = users.filter((u) =>
            informedUserIds.includes(u.id.toString())
          );

          return (
            <Autocomplete
              multiple
              options={users}
              getOptionLabel={(option) => option.full_name}
              value={selectedUsers}
              onChange={(_, value) => {
                field.onChange(value.map((u) => u.id.toString()));
              }}
              disabled={isSubmitting || isLoading}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Người được thông báo"
                  placeholder="Chọn người được thông báo"
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option.id}
                    label={option.full_name}
                  />
                ))
              }
            />
          );
        }}
      />

      <Divider sx={{ my: 2 }} />

      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        Tệp đính kèm
      </Typography>
      <FileUploadComponent
        maxFiles={5}
        maxSize={5 * 1024 * 1024}
        acceptedTypes={['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'png', 'txt', 'zip']}
        onFilesSelected={handleFilesSelected}
        onError={() => {}}
        existingFiles={task?.attachments || []}
        disabled={isSubmitting || isLoading}
      />

      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 2 }}>
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting || isLoading}
          startIcon={isSubmitting && <CircularProgress size={20} />}
        >
          {isSubmitting ? 'Đang lưu...' : task ? 'Cập nhật' : 'Tạo Task'}
        </Button>
      </Box>
    </Box>
    </LocalizationProvider>
  );
}
