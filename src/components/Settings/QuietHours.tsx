import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Stack,
  Alert,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { Moon } from 'lucide-react';
import { useState, useEffect } from 'react';

interface QuietHoursProps {
  startTime: string;
  endTime: string;
  enabled: boolean;
  onChange: (startTime: string, endTime: string, enabled: boolean) => void;
}

export default function QuietHours({
  startTime,
  endTime,
  enabled,
  onChange,
}: QuietHoursProps) {
  const [error, setError] = useState('');
  const [localStart, setLocalStart] = useState(startTime);
  const [localEnd, setLocalEnd] = useState(endTime);
  const [localEnabled, setLocalEnabled] = useState(enabled);

  useEffect(() => {
    setLocalStart(startTime);
    setLocalEnd(endTime);
    setLocalEnabled(enabled);
  }, [startTime, endTime, enabled]);

  const handleStartChange = (value: string) => {
    setLocalStart(value);
    validateAndUpdate(value, localEnd, localEnabled);
  };

  const handleEndChange = (value: string) => {
    setLocalEnd(value);
    validateAndUpdate(localStart, value, localEnabled);
  };

  const handleEnabledChange = (checked: boolean) => {
    setLocalEnabled(checked);
    validateAndUpdate(localStart, localEnd, checked);
  };

  const validateAndUpdate = (start: string, end: string, isEnabled: boolean) => {
    if (!isEnabled) {
      setError('');
      onChange(start, end, isEnabled);
      return;
    }

    if (start && end) {
      if (start >= end) {
        setError('Start time must be before end time');
        return;
      }
    }

    setError('');
    onChange(start, end, isEnabled);
  };

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Moon size={20} />
          Quiet Hours
        </Typography>

        <Stack spacing={2}>
          {/* Enable Quiet Hours */}
          <FormControlLabel
            control={
              <Checkbox
                checked={localEnabled}
                onChange={(e) => handleEnabledChange(e.target.checked)}
                color="primary"
              />
            }
            label={
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                  Enable Quiet Hours
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Pause notifications during specified hours
                </Typography>
              </Box>
            }
          />

          {/* Time Pickers */}
          {localEnabled && (
            <>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
                <TextField
                  label="From"
                  type="time"
                  value={localStart}
                  onChange={(e) => handleStartChange(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ step: 300 }}
                  fullWidth
                  error={!!error}
                />
                <TextField
                  label="To"
                  type="time"
                  value={localEnd}
                  onChange={(e) => handleEndChange(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ step: 300 }}
                  fullWidth
                  error={!!error}
                />
              </Box>

              {error && (
                <Alert severity="error" sx={{ fontSize: '0.875rem' }}>
                  {error}
                </Alert>
              )}

              {localStart && localEnd && !error && (
                <Alert severity="info" sx={{ fontSize: '0.875rem' }}>
                  Notifications will be paused from {localStart} to {localEnd}
                </Alert>
              )}
            </>
          )}

          {!localEnabled && (
            <Typography variant="caption" color="textSecondary" sx={{ fontStyle: 'italic' }}>
              Quiet hours are currently disabled
            </Typography>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

