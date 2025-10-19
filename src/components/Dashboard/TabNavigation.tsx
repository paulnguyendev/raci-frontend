import { Tabs, Tab, Box, Paper } from '@mui/material';

export type TabType = 'all' | 'my-tasks' | 'created-by-me' | 'review' | 'approval' | 'done';

interface TabNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  counts?: {
    all?: number;
    myTasks?: number;
    createdByMe?: number;
    review?: number;
    approval?: number;
    done?: number;
  };
}

const tabs: { value: TabType; label: string; countKey: keyof NonNullable<TabNavigationProps['counts']> }[] = [
  { value: 'all', label: 'All Tasks', countKey: 'all' },
  { value: 'my-tasks', label: 'My Tasks', countKey: 'myTasks' },
  { value: 'created-by-me', label: 'Created by Me', countKey: 'createdByMe' },
  { value: 'review', label: 'Review', countKey: 'review' },
  { value: 'approval', label: 'Approval', countKey: 'approval' },
  { value: 'done', label: 'Done', countKey: 'done' },
];

export default function TabNavigation({ activeTab, onTabChange, counts = {} }: TabNavigationProps) {
  return (
    <Paper sx={{ mb: 3 }}>
      <Tabs
        value={activeTab}
        onChange={(_, newValue) => onTabChange(newValue as TabType)}
        sx={{
          borderBottom: '1px solid #e0e0e0',
          '& .MuiTab-root': {
            textTransform: 'none',
            fontSize: '0.95rem',
            fontWeight: 500,
          },
          '& .MuiTabs-indicator': {
            backgroundColor: '#1e40af',
            height: 3,
          },
        }}
      >
        {tabs.map((tab) => (
          <Tab
            key={tab.value}
            value={tab.value}
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {tab.label}
                {counts[tab.countKey] !== undefined && (
                  <Box
                    sx={{
                      backgroundColor: activeTab === tab.value ? '#1e40af' : '#e0e0e0',
                      color: activeTab === tab.value ? 'white' : '#666',
                      borderRadius: '12px',
                      px: 1.5,
                      py: 0.25,
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      minWidth: '24px',
                      textAlign: 'center',
                    }}
                  >
                    {counts[tab.countKey]}
                  </Box>
                )}
              </Box>
            }
          />
        ))}
      </Tabs>
    </Paper>
  );
}

