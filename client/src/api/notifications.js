import API from './axios';

export const notificationsApi = {
  getAll: (params) => API.get('/notifications', { params }),
  markAsRead: (id) => API.put(`/notifications/${id}/read`),
  delete: (id) => API.delete(`/notifications/${id}`),
  getUnreadCount: () => API.get('/notifications/unread-count'),
};
