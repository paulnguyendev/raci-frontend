import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Drawer,
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Typography,
  Button,
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import VisibilityIcon from '@mui/icons-material/Visibility';
import NotificationsIcon from '@mui/icons-material/Notifications';
import BarChartIcon from '@mui/icons-material/BarChart';
import SettingsIcon from '@mui/icons-material/Settings';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: HomeIcon, href: '/dashboard', roles: ['developer', 'mentor', 'manager'] },
    // { id: 'tasks', label: 'My Tasks', icon: CheckCircleIcon, href: '/tasks', roles: ['developer', 'mentor'] },
    { id: 'review', label: 'Review Center', icon: VisibilityIcon, href: '/review-center', roles: ['mentor'] },
    { id: 'notifications', label: 'Notifications', icon: NotificationsIcon, href: '/notifications', roles: ['developer', 'mentor', 'manager'] },
    { id: 'reports', label: 'Reports', icon: BarChartIcon, href: '/reports', roles: ['manager'] },
    { id: 'settings', label: 'Settings', icon: SettingsIcon, href: '/settings', roles: ['developer', 'mentor', 'manager'] },
  ];

  // Filter items by user role
  const filteredItems = navItems.filter(item => item.roles.includes(user.role));

  const isActive = (href: string) => location.pathname === href;

  const sidebarContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', backgroundColor: '#1f2937', color: 'white' }}>
      {/* Close Button (Mobile) */}
      {isMobile && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', p: 1 }}>
          <CloseIcon
            onClick={onClose}
            sx={{ cursor: 'pointer', '&:hover': { opacity: 0.7 } }}
          />
        </Box>
      )}

      {/* Navigation Items */}
      <List sx={{ flex: 1, px: 1, py: 2 }}>
        {filteredItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <ListItem key={item.id} disablePadding>
              <ListItemButton
                component={Link}
                to={item.href}
                onClick={() => isMobile && onClose()}
                sx={{
                  borderRadius: 1,
                  mb: 0.5,
                  backgroundColor: active ? '#1e40af' : 'transparent',
                  color: active ? 'white' : '#d1d5db',
                  '&:hover': {
                    backgroundColor: active ? '#1e40af' : '#374151',
                  },
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                  <Icon />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* User Info & Logout */}
      <Box sx={{ p: 2, borderTop: '1px solid #374151' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              backgroundColor: '#1e40af',
              fontSize: '0.875rem',
            }}
          >
            {user.full_name?.charAt(0).toUpperCase() || 'U'}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'white', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.full_name}
            </Typography>
            <Typography variant="caption" sx={{ color: '#9ca3af', textTransform: 'capitalize' }}>
              {user.role}
            </Typography>
          </Box>
        </Box>
        <Button
          fullWidth
          variant="outlined"
          color="error"
          size="small"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          sx={{
            borderColor: '#ef4444',
            color: '#ef4444',
            '&:hover': {
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              borderColor: '#ef4444',
            },
          }}
        >
          Logout
        </Button>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={open && isMobile}
        onClose={onClose}
        sx={{ display: { xs: 'block', md: 'none' } }}
      >
        <Box sx={{ width: 256 }}>
          {sidebarContent}
        </Box>
      </Drawer>

      {/* Desktop Sidebar */}
      <Box
        sx={{
          width: 256,
          display: { xs: 'none', md: 'block' },
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          zIndex: 1200,
        }}
      >
        {sidebarContent}
      </Box>
    </>
  );
}

