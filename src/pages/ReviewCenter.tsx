import { useState, useEffect, useMemo } from 'react';
import { MainLayout } from '@/components/Layout';
import {
  Box,
  Container,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Card,
  Button,
} from '@mui/material';
import { Clock, AlertCircle, CheckCircle, SkipForward, RefreshCw } from 'lucide-react';
import PendingReviewTab from '@/components/ReviewCenter/PendingReviewTab';
import BypassedTab from '@/components/ReviewCenter/BypassedTab';
import DoneTab from '@/components/ReviewCenter/DoneTab';
import DeadlineTab from '@/components/ReviewCenter/DeadlineTab';
import ReviewPanel from '@/components/ReviewCenter/ReviewPanel';
import { taskAPI } from '@/services/api';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`review-tabpanel-${index}`}
      aria-labelledby={`review-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function ReviewCenter() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState(0);
  const [allTasks, setAllTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [reviewPanelOpen, setReviewPanelOpen] = useState(false);

  // Fetch tasks for mentor review
  useEffect(() => {
    if (user.id) {
      fetchTasks();
    }
  }, [user.id]);

  // Calculate statistics
  const stats = useMemo(() => {
    const pending = allTasks.filter(t => t.status === 'review').length;
    const bypassed = allTasks.filter(t => t.mentor_review_pending === true).length;
    const done = allTasks.filter(t => t.status === 'done').length;
    const today = new Date();
    const threeDaysLater = new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000);
    const deadline = allTasks.filter(t => {
      if (!t.due_date) return false;
      const dueDate = new Date(t.due_date);
      return dueDate >= today && dueDate <= threeDaysLater;
    }).length;

    return { pending, bypassed, done, deadline };
  }, [allTasks]);

  const handleReviewTask = (task: any) => {
    setSelectedTask(task);
    setReviewPanelOpen(true);
  };

  const handleReviewSuccess = async () => {
    // Refresh tasks
    try {
      const response = await taskAPI.getTasks({
        mentor_id: user.id,
      });
      setAllTasks(response.data.data || response.data);
      setReviewPanelOpen(false);
      setSelectedTask(null);
    } catch (err: any) {
      console.error('Error refreshing tasks:', err);
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await taskAPI.getTasks({
        mentor_id: user.id,
      });
      setAllTasks(response.data.data || response.data);
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Error Alert */}
          {error && (
            <Alert severity="error" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          {/* Welcome Section */}
          <Paper
            sx={{
              background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)',
              color: 'white',
              p: 4,
              borderRadius: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Box>
              <Typography variant="h4" component="h1" sx={{ fontWeight: 700, mb: 1 }}>
                👨‍🏫 Mentor Review Center
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Manage your review workload and task approvals
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<RefreshCw size={20} />}
              onClick={fetchTasks}
              disabled={loading}
              sx={{
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                },
              }}
            >
              Refresh
            </Button>
          </Paper>

          {/* Stats Grid */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
            <Card
              sx={{
                height: 160,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                p: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: 3,
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Clock size={24} style={{ color: '#ff9800' }} />
                <Typography color="textSecondary" variant="body2" sx={{ fontWeight: 500 }}>
                  Pending Review
                </Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700 }} color="#ff9800">
                {stats.pending}
              </Typography>
            </Card>

            <Card
              sx={{
                height: 160,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                p: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: 3,
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <SkipForward size={24} style={{ color: '#ffc107' }} />
                <Typography color="textSecondary" variant="body2" sx={{ fontWeight: 500 }}>
                  Bypassed
                </Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700 }} color="#ffc107">
                {stats.bypassed}
              </Typography>
            </Card>

            <Card
              sx={{
                height: 160,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                p: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: 3,
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <CheckCircle size={24} style={{ color: '#4caf50' }} />
                <Typography color="textSecondary" variant="body2" sx={{ fontWeight: 500 }}>
                  Done
                </Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700 }} color="#4caf50">
                {stats.done}
              </Typography>
            </Card>

            <Card
              sx={{
                height: 160,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                p: 3,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: 3,
                  transform: 'translateY(-4px)',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <AlertCircle size={24} style={{ color: '#f44336' }} />
                <Typography color="textSecondary" variant="body2" sx={{ fontWeight: 500 }}>
                  Deadline Alert
                </Typography>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700 }} color="#f44336">
                {stats.deadline}
              </Typography>
            </Card>
          </Box>

          {/* Loading */}
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Paper>
              {/* Tabs */}
              <Tabs
                value={activeTab}
                onChange={(_, newValue) => setActiveTab(newValue)}
                sx={{ borderBottom: '1px solid #e0e0e0' }}
              >
                <Tab label={`🟠 Pending Review (${stats.pending})`} id="review-tab-0" />
                <Tab label={`🟡 Bypassed (${stats.bypassed})`} id="review-tab-1" />
                <Tab label={`🟢 Done (${stats.done})`} id="review-tab-2" />
                <Tab label={`🔴 Deadline (${stats.deadline})`} id="review-tab-3" />
              </Tabs>

              {/* Tab Content */}
              <Box sx={{ p: 3 }}>
                <TabPanel value={activeTab} index={0}>
                  <PendingReviewTab tasks={allTasks} onReview={handleReviewTask} />
                </TabPanel>

                <TabPanel value={activeTab} index={1}>
                  <BypassedTab tasks={allTasks} onReview={handleReviewTask} />
                </TabPanel>

                <TabPanel value={activeTab} index={2}>
                  <DoneTab tasks={allTasks} />
                </TabPanel>

                <TabPanel value={activeTab} index={3}>
                  <DeadlineTab tasks={allTasks} onReview={handleReviewTask} />
                </TabPanel>
              </Box>
            </Paper>
          )}

          {/* Review Panel */}
          {selectedTask && (
            <ReviewPanel
              open={reviewPanelOpen}
              task={selectedTask}
              onClose={() => {
                setReviewPanelOpen(false);
                setSelectedTask(null);
              }}
              onSuccess={handleReviewSuccess}
            />
          )}
        </Box>
      </Container>
    </MainLayout>
  );
}

