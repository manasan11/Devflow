import API from './axios';

export const tasksApi = {
  getAll: (params) => API.get('/tasks', { params }),
  getOne: (id) => API.get(`/tasks/${id}`),
  create: (data) => API.post('/tasks', data),
  update: (id, data) => API.put(`/tasks/${id}`, data),
  updateStatus: (id, status) => API.put(`/tasks/${id}/status`, { status }),
  delete: (id) => API.delete(`/tasks/${id}`),
  reorder: (tasks) => API.post('/tasks/reorder', { tasks }),
  getComments: (id) => API.get(`/tasks/${id}/comments`),
  addComment: (id, data) => API.post(`/tasks/${id}/comments`, data),
  updateChecklist: (id, checklist) => API.put(`/tasks/${id}/checklist`, { checklist }),
};
