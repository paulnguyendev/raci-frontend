import { useState, useMemo, useEffect } from 'react';
import { MainLayout } from '@/components/Layout';
import {
  Box,
  Container,
  Typography,
  Card,
  Paper,
  CircularProgress,
  Alert,
  Button,
} from '@mui/material';
import { Plus, RefreshCw } from 'lucide-react';
import TabNavigation from '@/components/Dashboard/TabNavigation';
import type { TabType } from '@/components/Dashboard/TabNavigation';
import TaskFilters from '@/components/Dashboard/TaskFilters';
import type { FilterValues } from '@/components/Dashboard/TaskFilters';
import TaskTable from '@/components/Dashboard/TaskTable';
import type { Task } from '@/components/Dashboard/TaskTable';
import TaskFormDialog from '@/components/TaskForm/TaskFormDialog';
import TaskDetailDrawer from '@/components/TaskDetail/TaskDetailDrawer';
import { taskAPI } from '@/services/api';

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [filters, setFilters] = useState<FilterValues>({
    keyword: '',
    status: '',
    priority: '',
    mentor: '',
    dueDate: '',
  });
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<any>(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  // Fetch tasks from API
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await taskAPI.getTasks();

      // Transform API response to Task format
      const tasks = response.data.data.map((task: any) => ({
        id: task.id.toString(),
        title: task.title,
        status: task.status,
        priority: task.priority || 'medium',
        responsible: task.responsible || 'Unassigned',
        mentor: task.consulted || 'Unassigned',
        client: task.accountable || 'N/A',
        dueDate: task.due_date || '',
        isOverdue: task.due_date ? new Date(task.due_date) < new Date() : false,
        createdBy: task.created_by,
      }));

      setAllTasks(tasks);
    } catch (err: any) {
      console.error('Error fetching tasks:', err);
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchTasks();
    setRefreshing(false);
  };

  const stats = [
    { label: 'Total Tasks', value: allTasks.length.toString(), subtitle: '+2 this week', color: 'primary' },
    { label: 'In Progress', value: allTasks.filter(t => t.status === 'doing').length.toString(), subtitle: 'Currently working', color: 'info' },
    { label: 'Pending Review', value: allTasks.filter(t => t.status === 'review').length.toString(), subtitle: 'Awaiting feedback', color: 'warning' },
    { label: 'Completed', value: allTasks.filter(t => t.status === 'done').length.toString(), subtitle: 'This month', color: 'success' },
  ];

  // Helper function to get user name from user object or string
  const getUserName = (user: any): string => {
    if (typeof user === 'string') return user;
    return user?.full_name || '';
  };

  // Filter tasks based on active tab and filters
  const filteredTasks = useMemo(() => {
    let tasks = allTasks;

    // Filter by tab
    if (activeTab === 'my-tasks') {
      tasks = tasks.filter(t => getUserName(t.mentor) === user.full_name);
    } else if (activeTab === 'created-by-me') {
      tasks = tasks.filter(t => t.createdBy?.id === user.id);
    } else if (activeTab === 'review') {
      tasks = tasks.filter(t => t.status === 'review');
    } else if (activeTab === 'approval') {
      tasks = tasks.filter(t => t.status === 'approval');
    } else if (activeTab === 'done') {
      tasks = tasks.filter(t => t.status === 'done');
    }

    // Filter by keyword
    if (filters.keyword) {
      tasks = tasks.filter(t =>
        t.title.toLowerCase().includes(filters.keyword.toLowerCase()) ||
        t.id.toLowerCase().includes(filters.keyword.toLowerCase())
      );
    }

    // Filter by status
    if (filters.status) {
      tasks = tasks.filter(t => t.status === filters.status);
    }

    // Filter by priority
    if (filters.priority) {
      tasks = tasks.filter(t => t.priority === filters.priority);
    }

    // Filter by mentor
    if (filters.mentor) {
      tasks = tasks.filter(t => getUserName(t.mentor) === filters.mentor);
    }

    // Filter by due date
    if (filters.dueDate) {
      tasks = tasks.filter(t => t.dueDate === filters.dueDate);
    }

    return tasks;
  }, [allTasks, activeTab, filters, user.full_name]);

  const mentors = Array.from(new Set(allTasks.map(t => t.mentor).filter(Boolean))) as string[];

  const handleTaskView = (task: Task) => {
    setSelectedTaskId(parseInt(task.id));
    setDetailDrawerOpen(true);
  };

  const handleTaskEdit = async (task: Task) => {
    try {
      // Fetch full task data with all fields
      const response = await taskAPI.getTask(parseInt(task.id));
      const fullTask = response.data.data || response.data;
      setEditingTask(fullTask);
      setFormDialogOpen(true);
    } catch (err: any) {
      console.error('Error fetching task for edit:', err);
      setError(err.response?.data?.message || 'Failed to load task for editing');
    }
  };

  const handleTaskDelete = (task: Task) => {
    console.log('Delete task:', task);
  };

  const handleResetFilters = () => {
    setFilters({
      keyword: '',
      status: '',
      priority: '',
      mentor: '',
      dueDate: '',
    });
  };

  const handleSearch = (query: string) => {
    setFilters({
      ...filters,
      keyword: query,
    });
  };

  return (
    <MainLayout onSearch={handleSearch}>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                Welcome back, {user.full_name}!
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9 }}>
                Here's what's happening with your tasks today.
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<RefreshCw size={20} />}
                onClick={handleRefresh}
                disabled={refreshing}
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  },
                  '&:disabled': {
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    color: 'rgba(255, 255, 255, 0.5)',
                  },
                }}
              >
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button
                variant="contained"
                startIcon={<Plus size={20} />}
                onClick={() => setFormDialogOpen(true)}
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  },
                }}
              >
                Add Task
              </Button>
            </Box>
          </Paper>

          {/* Stats Grid */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
            {stats.map((stat, index) => (
              <Card
                key={index}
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
                <Typography color="textSecondary" variant="body2" sx={{ fontWeight: 500, mb: 1.5 }}>
                  {stat.label}
                </Typography>
                <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }} color={stat.color}>
                  {stat.value}
                </Typography>
                <Typography variant="body2" color="textSecondary" sx={{ fontSize: '0.875rem' }}>
                  {stat.subtitle}
                </Typography>
              </Card>
            ))}
          </Box>

          <Box>
            {/* Tab Navigation */}
            <TabNavigation
              activeTab={activeTab}
              onTabChange={setActiveTab}
              counts={{
                all: allTasks.length,
                myTasks: allTasks.filter(t => t.mentor === user.full_name).length,
                createdByMe: allTasks.filter(t => t.createdBy?.id === user.id).length,
                review: allTasks.filter(t => t.status === 'review').length,
                approval: allTasks.filter(t => t.status === 'approval').length,
                done: allTasks.filter(t => t.status === 'done').length,
              }}
            />

            {/* Task Filters */}
            <TaskFilters
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetFilters}
              mentors={mentors}
            />

            {/* Task Table */}
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
              </Box>
            ) : (
              <TaskTable
                tasks={filteredTasks}
                onView={handleTaskView}
                onEdit={handleTaskEdit}
                onDelete={handleTaskDelete}
              />
            )}
          </Box>
        </Box>
      </Container>

      {/* Task Form Dialog */}
      <TaskFormDialog
        open={formDialogOpen}
        task={editingTask || undefined}
        onClose={() => {
          setFormDialogOpen(false);
          setEditingTask(null);
        }}
        onSuccess={() => {
          setFormDialogOpen(false);
          setEditingTask(null);
          fetchTasks();
        }}
      />

      {/* Task Detail Drawer */}
      <TaskDetailDrawer
        open={detailDrawerOpen}
        taskId={selectedTaskId || undefined}
        onClose={() => setDetailDrawerOpen(false)}
        onRefresh={fetchTasks}
      />
    </MainLayout>
  );
}

