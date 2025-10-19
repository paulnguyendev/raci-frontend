import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControlLabel,
  RadioGroup,
  Radio,
  Stack,
} from '@mui/material';
import { Clock } from 'lucide-react';

export type DigestFrequencyType = 'immediate' | 'hourly' | 'daily' | 'weekly';

interface DigestFrequencyProps {
  value: DigestFrequencyType;
  onChange: (frequency: DigestFrequencyType) => void;
}

const digestOptions: Array<{
  value: DigestFrequencyType;
  label: string;
  description: string;
}> = [
  {
    value: 'immediate',
    label: 'Immediate',
    description: 'Get notifications right away',
  },
  {
    value: 'hourly',
    label: 'Hourly',
    description: 'Digest every hour',
  },
  {
    value: 'daily',
    label: 'Daily',
    description: 'Digest once per day',
  },
  {
    value: 'weekly',
    label: 'Weekly',
    description: 'Digest once per week',
  },
];

export default function DigestFrequency({
  value,
  onChange,
}: DigestFrequencyProps) {
  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Clock size={20} />
          Digest Frequency
        </Typography>

        <RadioGroup
          value={value}
          onChange={(e) => onChange(e.target.value as DigestFrequencyType)}
        >
          <Stack spacing={1.5}>
            {digestOptions.map((option) => (
              <Box
                key={option.value}
                sx={{
                  p: 2,
                  border: '1px solid #e0e0e0',
                  borderRadius: 1,
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  backgroundColor: value === option.value ? '#f0f7ff' : 'transparent',
                  borderColor: value === option.value ? '#1e40af' : '#e0e0e0',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    backgroundColor: '#f9f9f9',
                    borderColor: '#1e40af',
                  },
                }}
                onClick={() => onChange(option.value)}
              >
                <FormControlLabel
                  value={option.value}
                  control={<Radio />}
                  label={
                    <Box sx={{ ml: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 500 }}>
                        {option.label}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {option.description}
                      </Typography>
                    </Box>
                  }
                  sx={{ m: 0, flex: 1 }}
                />
              </Box>
            ))}
          </Stack>
        </RadioGroup>
      </CardContent>
    </Card>
  );
}

