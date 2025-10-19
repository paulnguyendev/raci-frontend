import {
  Box,
  TextField,
  MenuItem,
  Button,
  Stack,
  Paper,
} from '@mui/material';
import { Search, X } from 'lucide-react';
import type { TaskStatus } from './StatusBadge';
import type { TaskPriority } from './PriorityBadge';

export interface FilterValues {
  keyword: string;
  status: TaskStatus | '';
  priority: TaskPriority | '';
  mentor: string;
  dueDate: string;
}

interface TaskFiltersProps {
  filters: FilterValues;
  onFilterChange: (filters: FilterValues) => void;
  onReset: () => void;
  mentors?: string[];
}

const statusOptions: { value: TaskStatus | ''; label: string }[] = [
  { value: '', label: 'All Status' },
  { value: 'todo', label: 'To Do' },
  { value: 'doing', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'approval', label: 'Approval' },
  { value: 'done', label: 'Done' },
  { value: 'reopen', label: 'Reopen' },
];

const priorityOptions: { value: TaskPriority | ''; label: string }[] = [
  { value: '', label: 'All Priority' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

function TaskFilters({
  filters,
  onFilterChange,
  onReset,
  mentors = [],
}: TaskFiltersProps) {
  const handleChange = (field: keyof FilterValues, value: string) => {
    onFilterChange({
      ...filters,
      [field]: value,
    });
  };

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Stack spacing={2}>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 2 }}>
          {/* Keyword Search */}
          <TextField
            placeholder="Search by keyword..."
            size="small"
            value={filters.keyword}
            onChange={(e) => handleChange('keyword', e.target.value)}
            InputProps={{
              startAdornment: <Search size={18} style={{ marginRight: 8 }} />,
            }}
          />

          {/* Status Filter */}
          <TextField
            select
            label="Status"
            size="small"
            value={filters.status}
            onChange={(e) => handleChange('status', e.target.value)}
          >
            {statusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          {/* Priority Filter */}
          <TextField
            select
            label="Priority"
            size="small"
            value={filters.priority}
            onChange={(e) => handleChange('priority', e.target.value)}
          >
            {priorityOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </TextField>

          {/* Mentor Filter */}
          <TextField
            select
            label="Mentor"
            size="small"
            value={filters.mentor}
            onChange={(e) => handleChange('mentor', e.target.value)}
          >
            <MenuItem value="">All Mentors</MenuItem>
            {mentors.map((mentor) => (
              <MenuItem key={mentor} value={mentor}>
                {mentor}
              </MenuItem>
            ))}
          </TextField>

          {/* Due Date Filter */}
          <TextField
            type="date"
            label="Due Date"
            size="small"
            value={filters.dueDate}
            onChange={(e) => handleChange('dueDate', e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </Box>

        {/* Reset Button */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<X size={18} />}
            onClick={onReset}
          >
            Reset Filters
          </Button>
        </Box>
      </Stack>
    </Paper>
  );
}

export default TaskFilters;

