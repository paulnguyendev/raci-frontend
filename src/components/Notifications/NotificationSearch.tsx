import { TextField, InputAdornment, IconButton } from '@mui/material';
import { Search, X } from 'lucide-react';

interface NotificationSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function NotificationSearch({
  value,
  onChange,
  placeholder = 'Search notifications...',
}: NotificationSearchProps) {
  return (
    <TextField
      fullWidth
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      size="small"
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <Search size={18} style={{ color: '#999' }} />
          </InputAdornment>
        ),
        endAdornment: value && (
          <InputAdornment position="end">
            <IconButton
              size="small"
              onClick={() => onChange('')}
              edge="end"
              sx={{ mr: -1 }}
            >
              <X size={18} />
            </IconButton>
          </InputAdornment>
        ),
      }}
      sx={{
        backgroundColor: '#f5f5f5',
        borderRadius: 1,
        '& .MuiOutlinedInput-root': {
          '& fieldset': {
            borderColor: '#e0e0e0',
          },
          '&:hover fieldset': {
            borderColor: '#1e40af',
          },
        },
      }}
    />
  );
}

