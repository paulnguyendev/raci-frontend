import { Avatar, Box, Typography, Tooltip } from '@mui/material';

interface User {
  id?: number;
  full_name: string;
  email?: string;
  role?: string;
  avatar_url?: string;
}

interface UserAvatarProps {
  user: User;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
  showTooltip?: boolean;
  sx?: any;
}

/**
 * UserAvatar Component
 * 
 * Displays user avatar with optional name and tooltip.
 * Shows user initials if avatar is not available.
 * Responsive sizing for different screen sizes.
 */
export default function UserAvatar({
  user,
  size = 'medium',
  showName = true,
  showTooltip = true,
  sx = {},
}: UserAvatarProps) {
  // Get avatar size based on size prop
  const getSizePixels = (sizeType: string) => {
    switch (sizeType) {
      case 'small':
        return { xs: 20, sm: 24 };
      case 'large':
        return { xs: 32, sm: 40 };
      case 'medium':
      default:
        return { xs: 24, sm: 32 };
    }
  };

  const avatarSize = getSizePixels(size);

  // Get user initials
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate a consistent color based on user name
  const getAvatarColor = (name: string) => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
      '#F7DC6F', '#BB8FCE', '#85C1E2', '#F8B88B', '#A9DFBF',
    ];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const tooltipTitle = showTooltip
    ? `${user.full_name}${user.role ? ` (${user.role})` : ''}${user.email ? ` - ${user.email}` : ''}`
    : '';

  const avatar = (
    <Avatar
      src={user.avatar_url}
      alt={user.full_name}
      sx={{
        width: avatarSize,
        height: avatarSize,
        backgroundColor: getAvatarColor(user.full_name),
        color: '#fff',
        fontWeight: 600,
        fontSize: size === 'small' ? '0.65rem' : size === 'large' ? '0.9rem' : '0.75rem',
        cursor: showTooltip ? 'pointer' : 'default',
        ...sx,
      }}
    >
      {getInitials(user.full_name)}
    </Avatar>
  );

  const content = showName ? (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {avatar}
      <Typography
        variant={size === 'small' ? 'caption' : 'body2'}
        sx={{
          fontWeight: 500,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {user.full_name}
      </Typography>
    </Box>
  ) : (
    avatar
  );

  if (showTooltip && tooltipTitle) {
    return <Tooltip title={tooltipTitle}>{content}</Tooltip>;
  }

  return content;
}

