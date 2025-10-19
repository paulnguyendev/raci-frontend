import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Task API endpoints
export const taskAPI = {
  // Get all tasks with filters
  getTasks: (params?: {
    status?: string;
    priority?: string;
    mentor_id?: number;
    due_from?: string;
    due_to?: string;
    keyword?: string;
    page?: number;
  }) => {
    return api.get('/tasks', { params });
  },

  // Get single task
  getTask: (id: number) => {
    return api.get(`/tasks/${id}`);
  },

  // Create task
  createTask: (data: any) => {
    if (data instanceof FormData) {
      return api.post('/tasks', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
    return api.post('/tasks', data);
  },

  // Update task
  updateTask: (id: number, data: any) => {
    if (data instanceof FormData) {
      return api.patch(`/tasks/${id}`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
    return api.patch(`/tasks/${id}`, data);
  },

  // Delete task
  deleteTask: (id: number) => {
    return api.delete(`/tasks/${id}`);
  },

  // Change task status
  setStatus: (id: number, data: any) => {
    // Support both old format (string) and new format (object with status, comment, reason)
    const payload = typeof data === 'string' ? { status: data } : data;
    return api.post(`/tasks/${id}/status`, payload);
  },

  // Review task (mentor review)
  reviewTask: (id: number, data: any) => {
    if (data instanceof FormData) {
      return api.post(`/tasks/${id}/review`, data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    }
    return api.post(`/tasks/${id}/review`, data);
  },

  // Add comment to task
  addComment: (id: number, data: { content: string; type?: string; source?: string }) => {
    return api.post(`/tasks/${id}/comments`, {
      content: data.content,
      type: data.type || 'note',
      source: data.source || 'internal',
    });
  },

  // Upload task attachments
  uploadAttachments: (id: number, formData: FormData) => {
    return api.post(`/tasks/${id}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Upload comment attachments
  uploadCommentAttachments: (taskId: number, commentId: number, formData: FormData) => {
    return api.post(`/tasks/${taskId}/comments/${commentId}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Download file
  downloadFile: (taskId: number, fileId: string) => {
    return api.get(`/tasks/${taskId}/files/${fileId}/download`, {
      responseType: 'blob',
    });
  },

  // Delete file
  deleteFile: (taskId: number, fileId: string) => {
    return api.delete(`/tasks/${taskId}/files/${fileId}`);
  },
};

// User API endpoints
export const userAPI = {
  // Get all users
  getUsers: () => {
    return api.get('/users');
  },

  // Get current user
  getCurrentUser: () => {
    return api.get('/me');
  },
};

// Notification API endpoints
export const notificationAPI = {
  // Get notifications
  getNotifications: (params?: { unread?: boolean; page?: number }) => {
    return api.get('/notifications', { params });
  },

  // Get notification stats
  getStats: () => {
    return api.get('/notifications/stats');
  },

  // Mark notification as read
  markAsRead: (id: number) => {
    return api.post(`/notifications/${id}/read`);
  },

  // Mark all notifications as read
  markAllAsRead: () => {
    return api.post('/notifications/mark-all-read');
  },
};

// Contact API endpoints
export const contactAPI = {
  // Get all contacts
  getContacts: () => {
    return api.get('/contacts');
  },
};

// User Preference API endpoints
export const preferenceAPI = {
  // Get notification preferences
  getPreferences: () => {
    return api.get('/preferences');
  },

  // Update notification preferences
  updatePreferences: (data: {
    in_app_enabled: boolean;
    email_enabled: boolean;
    digest_frequency: 'immediate' | 'hourly' | 'daily' | 'weekly';
    quiet_hours_enabled: boolean;
    quiet_hours_start: string;
    quiet_hours_end: string;
  }) => {
    return api.post('/preferences', data);
  },
};

export default api;

