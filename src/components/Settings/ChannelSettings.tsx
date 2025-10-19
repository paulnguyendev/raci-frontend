import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControlLabel,
  Switch,
  Stack,
} from '@mui/material';
import { Bell, Mail } from 'lucide-react';

interface ChannelSettingsProps {
  inAppEnabled: boolean;
  emailEnabled: boolean;
  onChange: (channel: 'in_app' | 'email', enabled: boolean) => void;
}

export default function ChannelSettings({
  inAppEnabled,
  emailEnabled,
  onChange,
}: ChannelSettingsProps) {
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Bell size={20} />
          Notification Channels
        </Typography>

        <Stack spacing={2}>
          {/* In-App Notifications */}
          <Box
            sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              '&:hover': {
                backgroundColor: '#f9f9f9',
              },
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                In-App Notifications
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Receive notifications within the application
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={inAppEnabled}
                  onChange={(e) => onChange('in_app', e.target.checked)}
                  color="primary"
                />
              }
              label=""
              sx={{ m: 0 }}
            />
          </Box>

          {/* Email Notifications */}
          <Box
            sx={{
              p: 2,
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              '&:hover': {
                backgroundColor: '#f9f9f9',
              },
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Mail size={16} />
                Email Notifications
              </Typography>
              <Typography variant="caption" color="textSecondary">
                Receive notifications via email
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={emailEnabled}
                  onChange={(e) => onChange('email', e.target.checked)}
                  color="primary"
                />
              }
              label=""
              sx={{ m: 0 }}
            />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

