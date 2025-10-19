import { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Paper,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Stack,
} from '@mui/material';
import { Save, X } from 'lucide-react';
import { MainLayout } from '@/components/Layout';
import NotificationPreferences from '@/components/Settings/NotificationPreferences';
import type { NotificationPreferencesData } from '@/components/Settings/NotificationPreferences';
import { preferenceAPI } from '@/services/api';

const DEFAULT_PREFERENCES: NotificationPreferencesData = {
  in_app_enabled: true,
  email_enabled: true,
  digest_frequency: 'immediate',
  quiet_hours_enabled: false,
  quiet_hours_start: '22:00',
  quiet_hours_end: '07:00',
};

export default function Settings() {
  const [preferences, setPreferences] = useState<NotificationPreferencesData>(
    DEFAULT_PREFERENCES
  );
  const [originalPreferences, setOriginalPreferences] = useState<NotificationPreferencesData>(
    DEFAULT_PREFERENCES
  );
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Fetch preferences from API
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await preferenceAPI.getPreferences();
        const prefs = response.data.data;
        setPreferences(prefs);
        setOriginalPreferences(prefs);
      } catch (err: any) {
        console.error('Error loading preferences:', err);
        setError(err.response?.data?.message || 'Failed to load preferences');
        // Use default preferences on error
        setPreferences(DEFAULT_PREFERENCES);
        setOriginalPreferences(DEFAULT_PREFERENCES);
      } finally {
        setLoading(false);
      }
    };

    fetchPreferences();
  }, []);

  const hasChanges =
    JSON.stringify(preferences) !== JSON.stringify(originalPreferences);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      // Call API to save preferences
      await preferenceAPI.updatePreferences(preferences);

      setOriginalPreferences(preferences);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error saving preferences:', err);
      setError(err.response?.data?.message || err.message || 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      if (window.confirm('Discard unsaved changes?')) {
        setPreferences(originalPreferences);
      }
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <Container maxWidth="lg" sx={{ py: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        </Container>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Header */}
          <Paper
            sx={{
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              color: 'white',
              p: 4,
              borderRadius: 2,
            }}
          >
            <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
              ⚙️ Settings
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9, mt: 1 }}>
              Manage your notification preferences
            </Typography>
          </Paper>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Success Alert */}
          {success && (
            <Alert severity="success" onClose={() => setSuccess(false)}>
              Settings saved successfully!
            </Alert>
          )}

          {/* Preferences Form */}
          <NotificationPreferences
            data={preferences}
            onChange={setPreferences}
          />

          {/* Action Buttons */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ pt: 2 }}
          >
            <Button
              variant="contained"
              startIcon={<Save size={20} />}
              onClick={handleSave}
              disabled={!hasChanges || saving}
              sx={{
                backgroundColor: '#1e40af',
                '&:hover': {
                  backgroundColor: '#1e3a8a',
                },
              }}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button
              variant="outlined"
              startIcon={<X size={20} />}
              onClick={handleCancel}
              disabled={!hasChanges || saving}
            >
              Cancel
            </Button>
          </Stack>

          {/* Info Text */}
          {!hasChanges && (
            <Typography variant="caption" color="textSecondary" sx={{ textAlign: 'center' }}>
              No unsaved changes
            </Typography>
          )}
        </Box>
      </Container>
    </MainLayout>
  );
}

