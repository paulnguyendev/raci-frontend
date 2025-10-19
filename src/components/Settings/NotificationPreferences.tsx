import { Box } from '@mui/material';
import ChannelSettings from './ChannelSettings';
import DigestFrequency from './DigestFrequency';
import type { DigestFrequencyType } from './DigestFrequency';
import QuietHours from './QuietHours';

export interface NotificationPreferencesData {
  in_app_enabled: boolean;
  email_enabled: boolean;
  digest_frequency: DigestFrequencyType;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
}

interface NotificationPreferencesProps {
  data: NotificationPreferencesData;
  onChange: (data: NotificationPreferencesData) => void;
}

export default function NotificationPreferences({
  data,
  onChange,
}: NotificationPreferencesProps) {
  const handleChannelChange = (channel: 'in_app' | 'email', enabled: boolean) => {
    onChange({
      ...data,
      [channel === 'in_app' ? 'in_app_enabled' : 'email_enabled']: enabled,
    });
  };

  const handleDigestFrequencyChange = (frequency: DigestFrequencyType) => {
    onChange({
      ...data,
      digest_frequency: frequency,
    });
  };

  const handleQuietHoursChange = (
    startTime: string,
    endTime: string,
    enabled: boolean
  ) => {
    onChange({
      ...data,
      quiet_hours_enabled: enabled,
      quiet_hours_start: startTime,
      quiet_hours_end: endTime,
    });
  };

  return (
    <Box>
      <ChannelSettings
        inAppEnabled={data.in_app_enabled}
        emailEnabled={data.email_enabled}
        onChange={handleChannelChange}
      />

      <DigestFrequency
        value={data.digest_frequency}
        onChange={handleDigestFrequencyChange}
      />

      <QuietHours
        startTime={data.quiet_hours_start}
        endTime={data.quiet_hours_end}
        enabled={data.quiet_hours_enabled}
        onChange={handleQuietHoursChange}
      />
    </Box>
  );
}

